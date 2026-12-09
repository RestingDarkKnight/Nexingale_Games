-- Baseline migration for the Trading Arena scaffold.
--
-- The full schema (26 tables in per-module schemas, all with RLS) is sketched in
-- architecture/schema_sketch.sql and lands in its own reviewed PR. This baseline only
-- records the conventions every later migration follows:
--   * tables live in per-module schemas, never in the exposed `public` schema (ADR-03);
--   * RLS is enabled on every table with deny-all as a backstop;
--   * migrations are expand/contract; destructive changes need explicit approval (08 §4).

create extension if not exists pgcrypto with schema extensions;
