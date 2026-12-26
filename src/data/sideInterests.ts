/**
 * Work kept outside the employment timeline.
 *
 * VERIFICATION NOTES — read before editing:
 *  - Aritra asked on 26 Dec 2026 for Valivo AI to be shown as a side interest.
 *    It is not a role: do not add a title or dates, or move it to experience.ts.
 *  - The description paraphrases docs/submission/post.md and the README in the
 *    public tenderlens repository.
 */

export type SideInterest = {
  id: string;
  name: string;
  body: string;
  project?: { slug: string; name: string };
};

export const sideInterests: SideInterest[] = [
  {
    id: 'valivo',
    name: 'Valivo AI',
    body: 'AI automation for business workflows, built around agentic systems that work through long, messy documents. I pursue it on the side, separate from the roles above. TenderLens is its first vertical.',
    project: { slug: 'tenderlens', name: 'TenderLens' },
  },
];
