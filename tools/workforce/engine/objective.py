"""Turn an executive objective into checked, local LangGraph assignments."""

import re


def _task_words(task, key):
    """Words that describe a task for goal-based matching.

    Combines the explicit topics with the key and title so a generated goal can
    match a task even when the caller supplied no curated topic list. Common
    stopwords are excluded so an objective is not matched on filler words.
    """
    stop = {"the", "a", "an", "to", "of", "and", "or", "for", "with", "in", "on", "is", "are", "be"}
    words = set(re.findall(r"[a-z]+", str(task.get("topics") or "").lower())) - stop
    words.update(set(re.findall(r"[a-z]+", str(key).lower())) - stop)
    words.update(set(re.findall(r"[a-z]+", str(task.get("title") or "").lower())) - stop)
    return words


def decompose(objective, catalog, goal=None):
    """Select and order the assignments that satisfy an objective.

    Two selection modes are supported and may be combined:

    * Topic match (default): an objective word that appears in a task's topics,
      key, or title selects that task. This preserves the original behaviour.
    * Goal match (``goal``): an explicit list of task keys that must be included
      in the plan, each with its prerequisites. This lets a caller decompose an
      objective into goals that are not described by any curated topic, so the
      engine can act on objectives beyond the predefined recipes.

    Dependencies are always resolved first and cycles are rejected.
    """

    words = set(re.findall(r"[a-z]+", objective.lower()))
    work = {}
    for item in catalog:
        key = item["key"]
        if key in work:
            raise ValueError(f"Duplicate assignment {key}")
        work[key] = item

    selected = {}
    visiting = set()

    def include(key):
        if key in selected:
            return
        if key in visiting or key not in work:
            raise ValueError(f"Invalid assignment dependency {key}")
        visiting.add(key)
        item = work[key]
        for prerequisite in item.get("after", ()):
            include(prerequisite)
        visiting.remove(key)
        selected[key] = item

    for item in work.values():
        if words.intersection(_task_words(item, item["key"])):
            include(item["key"])

    for key in goal or ():
        if key not in work:
            raise ValueError(f"Goal {key} does not match an approved assignment scope.")
        include(key)

    if not selected:
        raise ValueError("The objective does not match an approved assignment scope.")
    indices = {key: index for index, key in enumerate(selected, 1)}
    return [
        {
            **item["task"],
            "depends_on": [indices[key] for key in item.get("after", ())],
        }
        for item in selected.values()
    ]
