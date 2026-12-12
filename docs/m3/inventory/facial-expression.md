# Selected facial-expression inventory reconciliation

This provisional slice covers orbicularis oculi, orbicularis oris, zygomaticus major, zygomaticus minor, and buccinator. TA2 terms come from Part 2, printed pp. 74–75 and Endnotes 298 and 301. [FIPAT TA2 official reference](https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf)

| Structure | TA2 terms | Exact FMA whole term · left · right | Pinned source geometry |
| --- | --- | --- | --- |
| Orbicularis oculi | 2066 whole, 2067 palpebral, 2068 ciliary bundle, 2069 deep palpebral, 2070 orbital | FMA:46779 · FMA:46793 · FMA:46792 | Two nodes per side, orbital (2,390 triangles) and palpebral (830). Each pair is a candidate whole-muscle aggregate for one eye. |
| Orbicularis oris | 2073 whole, 2074 marginal, 2075 labial | FMA:46841 · — · — | 1,880 triangles per source half. Combine both paths as one candidate whole-ring aggregate, pending midline alignment. |
| Zygomaticus major | 2079 | FMA:46810 · FMA:46813 · FMA:46812 | Separate whole node per side, 798 triangles each. |
| Zygomaticus minor | 2080 | FMA:46811 · FMA:46815 · FMA:46814 | Separate whole node per side, 432 triangles each. |
| Buccinator | 2086 | FMA:46834 · FMA:46836 · FMA:46835 | Separate whole node per side, 884 triangles each. Exact source names are `Bucinatorl` and `Bucinatorr`. |

The Bot1 draft used placeholder FMA values for these five groups. The [machine-readable slice](facial-expression.json) records exact preferred-label FMA mappings and pinned FBX paths. The provisional inventory treats the orbicularis oris as one unpaired perioral complex with separate right and left mesh halves. A cadaver study describes inner and outer orbicularis oris rings interlinked with nearby muscles. [EMBL-EBI FMA listing](https://www.ebi.ac.uk/ols4/ontologies/fma) · [Perioral cadaver study](https://pubmed.ncbi.nlm.nih.gov/16547604/)

## Geometry and classification gaps

- Verify whether the palpebral source nodes contain the distinct deep palpebral (Horner's muscle or lacrimal part) and ciliary (muscle of Riolan) subdivisions. Neither has a separately named pinned node. The ciliary entry retains its TA2 bundle classification pending separate selection review. [TA2 terminology and Endnote 298](https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf) · [Eyelid histology](https://pmc.ncbi.nlm.nih.gov/articles/PMC1571450/) · [Lacrimal fiber histology](https://pmc.ncbi.nlm.nih.gov/articles/PMC11184418/)
- The marginal and labial parts of orbicularis oris have no named independent source nodes, and the source halves represent a different partition. FMA's peripheral term `fma276067` requires boundary review before inferring equivalence to TA2 labial. [TA2 terminology and Endnote 301](https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf) · [FMA listing](https://www.ebi.ac.uk/ols4/ontologies/fma)
- Check cranial alignment against orbital rims, zygomatic landmarks, both cheeks and the lips, with particular attention to the midline seam of the orbicularis oris aggregate. Record reviewed attachments, actions and innervation before gameplay binding.

The slice records 19 provisional identities, 13 geometry candidates (10 independent node candidates and three aggregates), and six independent geometry gaps. Twelve distinct FBX nodes contribute to the candidates. This slice contains no runtime or visual validation.
