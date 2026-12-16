export type CatalogEntry = {
  slug: string;
  title: string;
  category: string;
  description: string;
};

export const catalogEntries: CatalogEntry[] = [
  {
    slug: 'color-particles',
    title: 'Color Particles',
    category: 'Particle field / 3D',
    description: 'A colour field shaped by scroll, depth and the movement of the cursor.'
  },
  {
    slug: 'scroll-morph',
    title: 'Scroll Morph',
    category: 'Scroll / Transform',
    description: 'Geometry changes form one piece at a time as the page moves beneath you.'
  },
  {
    slug: 'timed-morph',
    title: 'Timed Morph',
    category: 'Timeline / Transform',
    description: 'A quiet choreography of shapes, each one turning before it becomes the next.'
  },
  {
    slug: 'timed-morph-particles',
    title: 'Timed Morph Particles',
    category: 'Immersive / 3D',
    description: 'The same transformation, staged full-bleed on a field of light.'
  },
  {
    slug: 'landing-page-with-morph',
    title: 'ModernWeb Digital Studio',
    category: 'Landing / 3D',
    description: 'A digital studio homepage built around a hero that is never quite still.'
  },
  {
    slug: 'particle-orbit',
    title: 'Particle Orbit',
    category: 'Orbit / Camera dolly',
    description: 'Rings turning at different speeds while the camera drifts in and out.'
  },
  {
    slug: 'prism-drift',
    title: 'Prism Drift',
    category: 'Prism / Chromatic',
    description: 'Three colour channels separate and recombine as the camera rolls.'
  },
  {
    slug: 'gravity-well',
    title: 'Gravity Well',
    category: 'Vortex / Dive',
    description: 'Matter falls into a vortex as the camera moves toward its centre.'
  },
  {
    slug: 'nebula-bloom',
    title: 'Nebula Bloom',
    category: 'Cloud / Breathing',
    description: 'A cloud that breathes and expands under a slow lateral camera drift.'
  },
  {
    slug: 'kinetic-grid',
    title: 'Kinetic Grid',
    category: 'Wave / Flythrough',
    description: 'A rippling mesh folds into a tunnel and the camera travels through it.'
  }
];
