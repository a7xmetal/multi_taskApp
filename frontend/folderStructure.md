````md id="p8x2nm"
# Why This Structure?

## api/

Central API layer.

Contains:

- axios instance
- interceptors
- request helpers

---

## app/

Application-level setup.

Example:

- query client
- constants
- config

---

## components/

Reusable UI pieces.

Example:

- Button
- Modal
- Input
- Table

These are generic.

---

## features/

Most important folder.

Each business domain gets its own module.

Example:

```txt
features/
  auth/
  organizations/
  projects/
  tasks/
  billing/
```

Each feature contains:

```txt
components/
hooks/
api/
types/
```

This is scalable frontend architecture.

---

## layouts/

Dashboard shell.

Example:

```txt
Sidebar/
Header/
MainLayout/
```

---

## pages/

Route-level pages.

Example:

```txt
LoginPage/
DashboardPage/
```

---

## providers/

App providers.

Example:

```txt
ReactQueryProvider/
ThemeProvider/
```

---

## store/

Zustand global stores.

Example:

```txt
authStore/
organizationStore/
```
````
