import { cn } from "@/lib/cn";

/** Tells visitors what a demo is and is not. Used beside the Marketing Studio and the paid ads demo. */
export function DemoNote({ className }: { className?: string }) {
  return (
    <aside className={cn("demo-note", className)} aria-label="About this demo">
      <p><b>This is a demo, so you can feel how marketing works.</b> It shows a small part of what we do. Real campaigns, organic or paid, involve more research, setup, testing and follow up, and our team handles every step for you.</p>
    </aside>
  );
}
