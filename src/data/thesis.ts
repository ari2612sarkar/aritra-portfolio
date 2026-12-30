/**
 * BTP 1, kept short. The title, the track and every result come from Aritra's own slides, "ML
 * Evaluation and Retrieval Engineering" (28 Nov 2026). The scorer was evaluated on Studio Ghibli
 * images, so its figures must not be read as results on Indian paintings. The linked repository
 * holds the dataset and the annotation tools, not the scorer or the retrieval code.
 *
 * The paintings are in the project's dataset, marked CC0 there, and were made before 1900.
 */
export const thesis = {
  name: 'BTP 1',
  programme: 'Bachelor Thesis Project I',
  title: 'Human-Verified Annotation and Retrieval-Grounded Reasoning for Assessing Tradition Consistency in Indian Folk Paintings',
  summary:
    'How faithfully does a painting follow its tradition, and on what evidence? I worked on one of the project’s two tracks, ML Evaluation and Retrieval Engineering: scoring a painting, finding the right references for it, and testing whether the numbers mean anything.',
  facts: [
    ['Supervisor', 'Dr. Priyadarshi Patnaik'],
    ['Department', 'Humanities and Social Sciences (HSS)'],
    ['Institution', 'IIT Kharagpur'],
    ['Presented', 'November 2026'],
  ],
  repository: { label: 'Dataset and annotation code', href: 'https://github.com/ari2612sarkar/Bachelor-Thesis-Project---I' },
  /** By the names in skills.ts, whose logos then list this project. */
  stack: ['Python', 'Gemini'],
  work: [
    {
      title: 'A style score without training',
      body: 'Frozen ResNet-34 features compare each patch of an image with reference images, and Gemini explains the result. A new style only needs new images.',
    },
    {
      title: 'Three hidden biases, found and reduced',
      body: 'The score was partly following image shape instead of style. Padding, masking and three zoom levels reduced that, at a cost of 0.07 AUROC.',
    },
    {
      title: 'Reasons that cite their source',
      body: 'TF-IDF retrieval finds the closest approved paintings, and each reason must name one. Confidence is computed in code, because the model always rated its own as high.',
    },
  ],
  results: [
    { value: '0.72–0.92', label: 'AUROC between style tiers', note: 'Tested on Studio Ghibli images, not yet on Indian paintings' },
    { value: '0.70', label: 'Cohen’s κ of the verdicts', note: 'For the step that explains the score' },
    { value: '369', label: 'Folk paintings in the corpus', note: '11 styles, with 74% of the images in four of them' },
  ],
  artworks: [
    { file: 'art-elephant', width: 385, height: 620, title: 'Mahant of Tarakeshwar Rides on an Elephant', detail: 'Kalighat, 19th century' },
    { file: 'art-rumal', width: 849, height: 600, title: 'Kalamkari Rumal', detail: 'Kalamkari, 17th century' },
    { file: 'art-radha-krishna', width: 384, height: 620, title: 'Radha and Krishna', detail: 'Kalighat, 19th century' },
    { file: 'art-mewar', width: 837, height: 600, title: 'Maharana Jagat Singh II of Mewar Dressed as a Bhil', detail: 'Mewar court, 18th century' },
    { file: 'art-vasudeva', width: 355, height: 620, title: 'A Serpent Protects Vasudeva', detail: 'Kalighat, 19th century' },
  ],
  credit: 'From the project’s dataset. Released as CC0 by the Cleveland Museum of Art and The Metropolitan Museum of Art.',
};
