# 06 · Admin & Platform

Administration of the platform itself, plus the access model everything else
depends on.

| #   | Feature                                          | Covers                                                        |
| --- | ------------------------------------------------ | ------------------------------------------------------------- |
| 01  | [Roles & Access Control](01-roles-and-access/)   | The 6 roles, the 3 guards, `account_status`, session identity |
| 02  | [Administration](02-administration/)             | Users, roles, applications, settings, export, monitoring      |
| 03  | [Shared Configuration](03-shared-configuration/) | Sidebar, vocabularies, colours, SEO, env validation           |

> **Read [Roles & Access Control](01-roles-and-access/) first**, whatever you
> came here for. It defines `requireRole`, `requireActionAuth`, and
> `requireApiAuth`, and the rule that identity always comes from the session
> and never the request payload. Every other feature assumes it.

Numbered last by privilege, not by importance — 01 is the most widely applicable
document in this whole set.

---

[← Feature Catalog](../README.md)
