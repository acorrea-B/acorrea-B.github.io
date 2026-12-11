# Contracts

One source of truth per contract. Implementers cite the `contract_ref` in their PR.

| contract               | contract_ref                   | status | file                                                   |
| ---------------------- | ------------------------------ | ------ | ------------------------------------------------------ |
| portfolio-content-data | `portfolio-content-data@1.0.0` | ready  | [portfolio-content-data.md](portfolio-content-data.md) |
| seo-structured-data    | `seo-structured-data@1.0.0`    | ready  | [seo-structured-data.md](seo-structured-data.md)       |

Versioning: additive change (new optional field, new key in both locales) bumps the minor version; removing, renaming or
changing the meaning of a field bumps the major version and needs a migration note. Source of the content: the approved
prototype copy (`copy.json`, locale blocks `en` and `es`); the profile at v1.10.0 wins on conflict; nothing is invented.
Bounded context: `product-brief:portfolio-site-build`.
