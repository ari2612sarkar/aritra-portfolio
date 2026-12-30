/**
 * The shapes the field can take. Order matters: the number is the shape's case in the shader.
 *
 *  core         a ring that draws loose data through its centre and sends it out in lanes
 *  disciplines  agents, services, storage and a network, one for each capability card
 *  dust         loose particles at every depth, between shapes
 *  seam         free movement on one side, checked rows on the other
 *  ridge        stacked traces, like a long recording
 *  clusters     groups of related points
 *  waves        a measured surface carrying one wave
 *  branches     a history of commits
 *  slash        the mark in the header
 */
export const FORMS = ['core', 'disciplines', 'dust', 'seam', 'ridge', 'clusters', 'waves', 'branches', 'slash'] as const;
export type Form = (typeof FORMS)[number];
