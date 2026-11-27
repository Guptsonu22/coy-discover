"use client";

import { motion } from "framer-motion";
import {
  Layers,
  Database,
  Code2,
  CheckCircle2,
  Cpu,
  ShieldCheck,
  Palette,
  Sparkles,
} from "lucide-react";

const TECH_ITEMS = [
  {
    name: "Next.js App Router",
    category: "Framework",
    desc: "React 19 with Turbo engine & server architecture",
    icon: Layers,
    status: "Active",
  },
  {
    name: "TypeScript",
    category: "Language",
    desc: "Strict type safety and robust API contracts",
    icon: Code2,
    status: "Active",
  },
  {
    name: "Tailwind CSS v4",
    category: "Styling",
    desc: "Modern CSS tokens and high-performance design",
    icon: Palette,
    status: "Active",
  },
  {
    name: "Prisma ORM",
    category: "Database",
    desc: "Type-safe database client and schema management",
    icon: Database,
    status: "Active",
  },
  {
    name: "SQLite",
    category: "Storage",
    desc: "Zero-configuration local embedded database",
    icon: Cpu,
    status: "Active",
  },
  {
    name: "Framer Motion",
    category: "Animation",
    desc: "Fluid motion primitives and layout transitions",
    icon: Sparkles,
    status: "Active",
  },
  {
    name: "Lucide React",
    category: "Icons",
    desc: "Clean, consistent icon system",
    icon: CheckCircle2,
    status: "Active",
  },
  {
    name: "Zod",
    category: "Validation",
    desc: "Declarative schema validation for data integrity",
    icon: ShieldCheck,
    status: "Active",
  },
];

export default function Home() {
  return (
    <div className="container mx-auto max-w-6xl px-4 py-12 sm:px-8 sm:py-16">
      {/* Hero Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/60 px-3.5 py-1 text-xs font-medium text-muted-foreground shadow-sm">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Stage 1 Completed: Project Initialized</span>
        </div>

        <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-foreground">
          Welcome to <span className="text-primary underline decoration-border/60">coy-discover</span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
          The foundation for the Coy SDE Intern assignment is initialized with a robust, production-grade architecture.
        </p>
      </motion.div>

      {/* Tech Stack Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {TECH_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-5 shadow-xs transition-all hover:border-foreground/20 hover:shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-foreground">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="inline-flex items-center rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    {item.status}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-card-foreground">
                  {item.name}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-border/60">
                <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">
                  {item.category}
                </span>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Architecture Readiness Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="mt-10 rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-xs"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-card-foreground">
              Architecture &amp; Environment Ready
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Directory structure, database schema, types, validations, and global styles are configured.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto text-xs font-mono text-muted-foreground bg-secondary/80 px-3 py-1.5 rounded-lg border border-border/60">
            <span>Status: Awaiting Next Stage</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
