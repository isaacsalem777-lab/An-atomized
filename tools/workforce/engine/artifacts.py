"""Validate immutable, locally supplied evidence and assets before staging."""

import hashlib
import json
import re
import struct
from pathlib import PurePosixPath
from urllib.parse import urlsplit


def artifact_path(path, kind):
    prefixes = {"research": "docs/", "anatomy-data": "docs/", "geometry": "public/assets/anatomy/"}
    suffix = ".glb" if kind == "geometry" else ".json"
    if (kind not in prefixes or not re.fullmatch(r"[A-Za-z0-9_./-]+", path)
            or not path.startswith(prefixes[kind]) or not path.endswith(suffix)
            or any(part in ("", ".", "..") for part in path.split("/"))):
        raise ValueError("Artifact path is outside its permitted format and directory")
    return PurePosixPath(path).as_posix()


def validate_glb(data, expected_nodes):
    if len(data) < 28:
        raise ValueError("Truncated GLB")
    magic, version, total, length, kind = struct.unpack_from("<4sIII4s", data)
    if (magic, version, total, kind) != (b"glTF", 2, len(data), b"JSON") or length % 4 or 28 + length > total:
        raise ValueError("Invalid GLB header or JSON chunk")
    document = json.loads(data[20:20 + length])
    size, chunk = struct.unpack_from("<I4s", data, 20 + length)
    if chunk != b"BIN\x00" or size % 4 or 28 + length + size != total:
        raise ValueError("Invalid GLB binary chunk")
    if document.get("asset", {}).get("version") != "2.0":
        raise ValueError("GLB document version mismatch")
    if any("uri" in item for key in ("buffers", "images") for item in document.get(key, [])):
        raise ValueError("External or embedded URI references are forbidden")
    buffers = document.get("buffers", [])
    if len(buffers) != 1 or not 0 < buffers[0].get("byteLength", 0) <= size:
        raise ValueError("GLB must contain one nonempty internal buffer")
    meshes = document.get("meshes", [])
    names = [item.get("name") for item in document.get("nodes", [])
             if type(item.get("mesh")) is int and 0 <= item["mesh"] < len(meshes)
             and meshes[item["mesh"]].get("primitives")]
    if not expected_nodes or len(set(expected_nodes)) != len(expected_nodes) or any(names.count(name) != 1 for name in expected_nodes):
        raise ValueError("Expected uniquely named mesh nodes were not found")
    return {"mesh_nodes": expected_nodes, "binary_bytes": size}


def validate_artifact(spec, data):
    kind = spec["kind"]
    path = artifact_path(spec["file"], kind)
    if hashlib.sha256(data).hexdigest() != spec["sha256"]:
        raise ValueError("Artifact digest differs from its approved reference")
    if kind == "geometry":
        summary = validate_glb(data, spec["nodes"])
    else:
        def unique_fields(pairs):
            result = dict(pairs)
            if len(result) != len(pairs):
                raise ValueError("Duplicate JSON field")
            return result
        document = json.loads(data.decode("utf-8-sig"), object_pairs_hook=unique_fields)
        if not isinstance(document, dict) or not spec.get("required_fields"):
            raise ValueError("Missing protected JSON field requirements")
        if any(field not in document or document[field] is None for field in spec["required_fields"]):
            raise ValueError("Missing required artifact fields")
        for field, expected in spec.get("assertions", {}).items():
            value = document
            for key in field.split("."):
                if not isinstance(value, dict) or key not in value:
                    raise ValueError(f"Protected assertion field is missing: {field}")
                value = value[key]
            if type(value) is not type(expected) or value != expected:
                raise ValueError(f"Protected artifact assertion failed: {field}")
        for field, minimum in spec.get("minimum_items", {}).items():
            if not isinstance(document.get(field), list) or len(document[field]) < minimum:
                raise ValueError(f"Artifact list is incomplete: {field}")
        if kind == "anatomy-data":
            sources = document.get("sourceRegistry", [])
            source_ids = {entry["id"] for entry in sources if urlsplit(entry["url"]).scheme == "https"
                          and urlsplit(entry["url"]).hostname in spec["source_hosts"]}
            if not source_ids or len(sources) != len(source_ids):
                raise ValueError("Anatomical sources must have unique IDs and approved HTTPS hosts")
            identities = set()
            for record in document["records"].values():
                sides = record["anatomyIds"]
                if (not sides or len(set(sides)) != len(sides) or identities.intersection(sides)
                        or any(not re.fullmatch(r"anatomy:muscle:[a-z0-9:-]+", side) for side in sides)
                        or record.get("lessonHome") is not None or record.get("lessonHomeGated") is not False):
                    raise ValueError("Anatomical identities must be unique and remain outside runtime lessons")
                identities.update(sides)
                for field in ("location", "origin", "insertion", "actions", "innervation"):
                    fact = record["facts"][field]
                    if not (fact.get("text") or fact.get("items")) or not fact["sourceIds"] or set(fact["sourceIds"]) - source_ids:
                        raise ValueError(f"Anatomical fact lacks a valid citation: {field}")
            if len(identities) != spec["identity_count"]:
                raise ValueError("Anatomical identity count changed")
        summary = {field: len(document[field]) if isinstance(document[field], (list, dict)) else document[field]
                   for field in spec["required_fields"]}
    return {"kind": kind, "path": path, "sha256": spec["sha256"], **summary}
