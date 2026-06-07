# Architecture Overview

## Purpose

This document explains the high-level architecture and the reasoning behind major system decisions.

---

## Multi-Tenancy Strategy

- **Approach:** Shared database with `workspaceId` on all tenant-owned tables
- **Reason:** Prevents cross-tenant data leaks while keeping operational complexity low
- **Tradeoffs:** Requires strict query discipline

---

## Core Domain Concepts

- **User:** Global identity
- **Workspace:** Tenant boundary, owns data and billing
- **Membership:** Joins users to workspaces with roles

---

## Authentication vs Authorization

- Authentication identifies the user
- Authorization determines what the user can do within a workspace
- Authorization is enforced on the backend

---

## RBAC Model (High-Level)

- Roles are assigned per membership
- Roles map to permissions
- Backend is the source of truth

---

## Billing Model

- Stripe subscriptions belong to workspaces
- Application logic reads subscription state from the database
- Stripe webhooks update billing state

# Organization Workflow

## 1. Create Organization

- Authenticated user creates org
- System:
   - creates Organization
   - creates Membership with role = OWNER, status = ACTIVE
- Must be atomic (transaction)

## 2. List My Organizations

- Fetch organizations where membership.userId === req.user.userId

## 3. Active Organization Selection

- Frontend sends X-Organization-Id header or /org/:orgId/\* routes
- Backend verifies membership and attaches organizationId to request

## 4. Org-Scoped Authorization

- Every business route must:
   - authenticate user
   - verify membership
   - check role

## 5. WE CREATE MEMBERSHIP WHEN CREATING AN ORGANIZATION

- An Organization stores the company data (name, status, timestamps), but it doesn’t track who belongs to it. A Membership represents a user’s relationship to the organization, including their role (e.g., OWNER, MEMBER).
- When a user creates an organization:
   - Create the Organization record.
   - Create a Membership linking the creator to the organization.

Without a membership:

- The system wouldn’t know who owns or belongs to the organization.
- Role-based access can’t be enforced.
  Key point: Membership is a separate table/collection that manages user → organization relationships.

## 6. MENTAL MODEL(ALWAYS REMEMBER)

- req.user->identity
- req.organization-> workspace
- Membership -> permission mapping

## 7. PROJECTS MODULE RULES (VERY IMPORTANT)

- Every Project must:
   - belong to an organization
   - be invisible to other orgs
   - respect roles

## 8. TASKS:

- Tasks must belong to a project and organization
- Tasks must have an assignee
- Anyone can create tasks
- Admins and owners can assign tasks to any org member

## 9. AUDIT SYSTEM:

- Be organization-aware
- Be generic (tasks, projects, users, etc.)
- Work from services, not controllers
- Avoid circular dependencies
- Be easy to extend later (webhooks, analytics)

## Big Idea First

- Audit logs = the main record (source of truth)
- Webhooks = just notifications about that record
  (Audit is the real thing.
  Webhook is just informing others that it happened.)
