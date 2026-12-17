export const studio = {
  name: 'ARCOVA',
  tagline: 'Architecture & Construction',
  email: 'hello@arcova.com',
  phone: '+1 (212) 555-0198',
  phoneHref: 'tel:+12125550198',
  address: ['123 Design Avenue', 'New York, NY 10001'],
  description:
    'We design and build thoughtful spaces that elevate how people live, work, and connect.',
}

export const navigation = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Projects', to: '/projects' },
  { label: 'Insights', to: '/insights' },
  { label: 'Contact', to: '/contact' },
]

export const socials = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com' },
  { label: 'Instagram', href: 'https://www.instagram.com' },
  { label: 'Pinterest', href: 'https://www.pinterest.com' },
  { label: 'X', href: 'https://x.com' },
]

const img = (id, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`

export const heroImage = img('1512917774080-9991f1c4c750', 2400)

export const defaultStats = [
  { id: 'years', value: 15, suffix: '+', label: 'Years of Experience' },
  { id: 'projects', value: 320, suffix: '+', label: 'Projects Completed' },
  { id: 'satisfaction', value: 98, suffix: '%', label: 'Client Satisfaction' },
  { id: 'awards', value: 25, suffix: '+', label: 'Industry Awards' },
]

export const projects = [
  {
    slug: 'horizon-residence',
    title: 'Horizon Residence',
    location: 'Los Angeles, CA',
    category: 'Residential Architecture',
    filter: 'Residential',
    year: '2024',
    area: '8,400 sq ft',
    image: img('1600585154340-be6161a56a0c', 1200),
    hero: img('1600585154340-be6161a56a0c', 2200),
    gallery: [img('1600607687939-ce8a6c25118c', 1400), img('1600566753086-00f18fb6b3ea', 1400), img('1494526585095-c41746248156', 1400)],
    titlePosition: 'bottom',
    featured: true,
    summary:
      'A cantilevered hillside residence where glass, stone and warm timber frame an uninterrupted horizon.',
    description: [
      'Perched above the Los Angeles basin, Horizon Residence was conceived as a single continuous gesture — a roof plane that floats over an open living platform. Floor-to-ceiling glazing dissolves the boundary between interior and landscape, while deep overhangs temper the California sun.',
      'The material palette is deliberately restrained: honed limestone, dark-stained oak and blackened steel. Every junction is drawn to a one-millimetre shadow gap, allowing light to articulate the architecture rather than ornament.',
      'Working alongside landscape architect Mara Ellison, the gardens were treated as a second structure — terraced planes of olive and native grasses that step down the slope and draw the eye toward the water.',
    ],
    facts: [
      { label: 'Client', value: 'Private' },
      { label: 'Scope', value: 'Architecture, Interiors' },
      { label: 'Status', value: 'Completed' },
    ],
  },
  {
    slug: 'aurora-office-tower',
    title: 'Aurora Office Tower',
    location: 'New York, NY',
    category: 'Commercial Architecture',
    filter: 'Commercial',
    year: '2023',
    area: '210,000 sq ft',
    image: img('1486406146926-c627a92ad1ab', 1200),
    hero: img('1486406146926-c627a92ad1ab', 2200),
    gallery: [img('1416331108676-a22ccb276e35', 1400), img('1511818966892-d7d671e672a2', 1400), img('1479839672679-a46483c0e7c8', 1400)],
    titlePosition: 'top',
    featured: true,
    summary:
      'A crystalline commercial tower whose faceted glass facade gathers and returns the changing New York sky.',
    description: [
      'Aurora was designed around a single idea: a workplace that behaves like daylight infrastructure. The tower’s faceted curtain wall is calibrated floor by floor to reduce solar gain while maximising diffuse light deep into the plate.',
      'A triple-height lobby in pale terrazzo and brushed bronze establishes a civic generosity unusual for Midtown. Above, column-free floors of 28,000 square feet offer the flexibility demanded by contemporary tenants.',
      'The project achieved LEED Platinum and was recognised with an AIA New York Design Award for its contribution to the street.',
    ],
    facts: [
      { label: 'Client', value: 'Aurora Holdings' },
      { label: 'Scope', value: 'Architecture, Core & Shell' },
      { label: 'Status', value: 'Completed' },
    ],
  },
  {
    slug: 'edgewood-villa',
    title: 'Edgewood Villa',
    location: 'Austin, TX',
    category: 'Luxury Residential',
    filter: 'Luxury Villas',
    year: '2025',
    area: '6,200 sq ft',
    image: img('1613490493576-7fde63acd811', 1200),
    hero: img('1613490493576-7fde63acd811', 2200),
    gallery: [img('1600210492486-724fe5c67fb0', 1400), img('1502005229762-cf1b2da7c5d6', 1400), img('1518005020951-eccb494ad742', 1400)],
    titlePosition: 'bottom',
    featured: true,
    summary:
      'A courtyard villa of pale limestone and bronze, organised around a reflecting pool and a single ancient oak.',
    description: [
      'Edgewood Villa takes the Texas courtyard house as its point of departure. Four wings enclose a central water court, shielding the interiors from the western sun while framing the canopy of a preserved live oak.',
      'Interiors by the studio’s own team continue the material logic — plaster, travertine and warm brass — with bespoke joinery that conceals storage and service within the architecture.',
      'The house operates almost entirely off-grid, with a 24kW photovoltaic array, greywater recycling and a geothermal loop discreetly integrated into the landscape.',
    ],
    facts: [
      { label: 'Client', value: 'Private' },
      { label: 'Scope', value: 'Architecture, Interiors, Landscape' },
      { label: 'Status', value: 'Completed' },
    ],
  },
  {
    slug: 'maple-street-residences',
    title: 'Maple Street Residences',
    location: 'Seattle, WA',
    category: 'Residential Development',
    filter: 'Residential',
    year: '2024',
    area: '96 units',
    image: img('1449844908441-8829872d2607', 1200),
    hero: img('1449844908441-8829872d2607', 2200),
    gallery: [img('1523217582562-09d0def993a6', 1400), img('1600607687939-ce8a6c25118c', 1400), img('1494526585095-c41746248156', 1400)],
    titlePosition: 'bottom',
    featured: true,
    summary:
      'Ninety-six homes above a public courtyard — a quiet, timber-clad addition to Seattle’s Capitol Hill.',
    description: [
      'Maple Street rethinks the mid-rise apartment block as a stacked neighbourhood. Every home receives a corner window and a planted balcony; the building steps back at the sixth floor to give the street daylight and a generous shared terrace.',
      'A cross-laminated timber structure stores 4,100 tonnes of CO₂ and allowed the frame to be erected in eleven weeks with a fraction of the usual site traffic.',
      'The ground floor is given over to a public courtyard, a small gallery and a café — amenities that belong to the city rather than the building.',
    ],
    facts: [
      { label: 'Client', value: 'Maple & Fifth' },
      { label: 'Scope', value: 'Architecture, Interiors' },
      { label: 'Status', value: 'Completed' },
    ],
  },
  {
    slug: 'atelier-noir',
    title: 'Atelier Noir',
    location: 'Chicago, IL',
    category: 'Interior Design',
    filter: 'Interior Design',
    year: '2025',
    area: '12,000 sq ft',
    image: img('1600210492486-724fe5c67fb0', 1200),
    hero: img('1600210492486-724fe5c67fb0', 2200),
    gallery: [img('1600566753086-00f18fb6b3ea', 1400), img('1502005229762-cf1b2da7c5d6', 1400), img('1494526585095-c41746248156', 1400)],
    titlePosition: 'bottom',
    summary:
      'A gallery-like workplace in charcoal plaster, oak and bronze, designed for a private investment studio.',
    description: [
      'Atelier Noir is an exercise in restraint. The existing loft’s concrete frame is exposed and repaired, then lined with charcoal lime plaster that absorbs light and gives the rooms a soft, almost acoustic quality.',
      'Furniture is built in: oak worktables, bronze shelving and a sculptural stair that doubles as the library. Nothing is decorative; everything is used.',
      'The project won Interior Design magazine’s Best of Year award in the small workplace category.',
    ],
    facts: [
      { label: 'Client', value: 'Confidential' },
      { label: 'Scope', value: 'Interiors, Furniture' },
      { label: 'Status', value: 'Completed' },
    ],
  },
  {
    slug: 'cliffside-house',
    title: 'Cliffside House',
    location: 'Big Sur, CA',
    category: 'Luxury Residential',
    filter: 'Luxury Villas',
    year: '2022',
    area: '4,800 sq ft',
    image: img('1512917774080-9991f1c4c750', 1200),
    hero: img('1512917774080-9991f1c4c750', 2200),
    gallery: [img('1600585154340-be6161a56a0c', 1400), img('1479839672679-a46483c0e7c8', 1400), img('1502005229762-cf1b2da7c5d6', 1400)],
    titlePosition: 'bottom',
    summary:
      'A weathered-steel and glass retreat balanced on the edge of the Pacific, invisible from the coastal road.',
    description: [
      'Sited below the ridge line to preserve the coastal view corridor, Cliffside House is clad in pre-oxidised steel that will continue to weather with the salt air.',
      'The plan is a single bar of living space opening onto a protected deck; a guest wing is buried into the slope, its roof planted with coastal sage.',
      'Structural engineering was developed in close collaboration with the geotechnical team to minimise disturbance to the fragile cliff face.',
    ],
    facts: [
      { label: 'Client', value: 'Private' },
      { label: 'Scope', value: 'Architecture, Landscape' },
      { label: 'Status', value: 'Completed' },
    ],
  },
  {
    slug: 'meridian-gallery',
    title: 'Meridian Gallery',
    location: 'Santa Fe, NM',
    category: 'Commercial Architecture',
    filter: 'Commercial',
    year: '2023',
    area: '18,000 sq ft',
    image: img('1511818966892-d7d671e672a2', 1200),
    hero: img('1511818966892-d7d671e672a2', 2200),
    gallery: [img('1518005020951-eccb494ad742', 1400), img('1416331108676-a22ccb276e35', 1400), img('1479839672679-a46483c0e7c8', 1400)],
    titlePosition: 'bottom',
    summary:
      'An adobe-informed contemporary gallery whose thick walls and roof lanterns shape desert light.',
    description: [
      'Meridian Gallery translates the region’s earthen building tradition into a contemporary language. Rammed earth walls, 600mm thick, provide thermal mass and a deep, quiet interior.',
      'Daylight enters through a sequence of roof lanterns calibrated to the gallery’s hanging programme, removing the need for artificial light during opening hours.',
      'The building is cooled entirely passively, using night-flush ventilation through operable clerestories.',
    ],
    facts: [
      { label: 'Client', value: 'Meridian Foundation' },
      { label: 'Scope', value: 'Architecture, Lighting' },
      { label: 'Status', value: 'Completed' },
    ],
  },
  {
    slug: 'the-quarry-house',
    title: 'The Quarry House',
    location: 'Hudson Valley, NY',
    category: 'Residential Architecture',
    filter: 'Residential',
    year: '2021',
    area: '5,600 sq ft',
    image: img('1600607687939-ce8a6c25118c', 1200),
    hero: img('1600607687939-ce8a6c25118c', 2200),
    gallery: [img('1613490493576-7fde63acd811', 1400), img('1523217582562-09d0def993a6', 1400), img('1600566753086-00f18fb6b3ea', 1400)],
    titlePosition: 'bottom',
    summary:
      'A weekend house built into a disused quarry, its concrete shell forming the walls of a walled garden.',
    description: [
      'The Quarry House occupies the footprint of a nineteenth-century stone quarry, using the existing cut faces as the rear wall of the house and the enclosure of a sheltered garden.',
      'A new board-formed concrete volume houses the living spaces, with a sequence of timber-lined sleeping cabins arranged along the quarry edge.',
      'Heating is provided by a ground-source heat pump, and the roof is a sedum meadow that returns the site to its pre-industrial water behaviour.',
    ],
    facts: [
      { label: 'Client', value: 'Private' },
      { label: 'Scope', value: 'Architecture, Interiors' },
      { label: 'Status', value: 'Completed' },
    ],
  },
]

export const projectFilters = ['All', 'Residential', 'Commercial', 'Interior Design', 'Luxury Villas']

export const services = [
  {
    slug: 'architecture',
    number: '01',
    title: 'Architecture',
    short: 'Architecture',
    blurb: 'Concept-driven designs that blend creativity and functionality.',
    description:
      'We approach every commission as an opportunity to make a lasting contribution to its place. Our architects lead the project from first sketch to final handover, balancing form, light, material and budget with equal seriousness.',
    features: ['Feasibility & site analysis', 'Concept and schematic design', 'Planning and approvals', 'Construction documentation'],
  },
  {
    slug: 'residential-construction',
    number: '02',
    title: 'Residential Construction',
    short: 'Residential Construction',
    blurb: 'Bespoke homes built with precision and care.',
    description:
      'Our in-house construction team builds private homes with the same attention we give the drawings. Direct control of the trades, transparent cost reporting and a single point of responsibility from foundation to final coat of paint.',
    features: ['Fixed-price contracts', 'Directly employed site teams', 'Bespoke joinery workshop', 'Defects-free handover'],
  },
  {
    slug: 'commercial-builds',
    number: '03',
    title: 'Commercial Builds',
    short: 'Commercial Builds',
    blurb: 'High-performance spaces for modern businesses.',
    description:
      'Workplaces, galleries and hospitality spaces designed around how organisations actually operate. We combine architectural ambition with the technical rigour that commercial projects demand.',
    features: ['Workplace strategy', 'Core & shell delivery', 'Fit-out and MEP coordination', 'Sustainability certification'],
  },
  {
    slug: 'interior-design',
    number: '04',
    title: 'Interior Design',
    short: 'Interior Design',
    blurb: 'Beautiful, functional interiors tailored to your lifestyle.',
    description:
      'Interiors are where architecture becomes daily life. Our studio designs complete schemes — materials, lighting, joinery and furniture — with the same restraint and precision as the buildings themselves.',
    features: ['Material and lighting schemes', 'Bespoke furniture and joinery', 'Art and object curation', 'Procurement and installation'],
  },
  {
    slug: 'project-management',
    number: '05',
    title: 'Project Management',
    short: 'Project Management',
    blurb: 'Seamless execution from concept to completion.',
    description:
      'One team accountable for programme, budget and quality. We coordinate consultants, contractors and suppliers, report clearly and resolve problems before they reach the site.',
    features: ['Programme and budget control', 'Consultant coordination', 'Procurement management', 'Post-occupancy support'],
  },
]

export const processSteps = [
  { number: '01', title: 'Discover', description: 'Understanding your vision, goals, and requirements.' },
  { number: '02', title: 'Design', description: 'Crafting intelligent designs that inspire and perform.' },
  { number: '03', title: 'Build', description: 'Expert construction with quality and precision.' },
  { number: '04', title: 'Deliver', description: 'On-time delivery with attention to every detail.' },
  { number: '05', title: 'Beyond', description: 'Ongoing support to ensure lasting satisfaction.' },
]

export const articles = [
  {
    slug: 'the-future-of-sustainable-architecture',
    title: 'The Future of Sustainable Architecture',
    category: 'Sustainability',
    date: '12 November 2026',
    readTime: '6 min read',
    image: img('1479839672679-a46483c0e7c8', 1200),
    hero: img('1479839672679-a46483c0e7c8', 2200),
    excerpt:
      'Embodied carbon, passive comfort and materials that age well — where the next decade of responsible building is heading.',
    body: [
      {
        heading: 'Beyond the energy bill',
        paragraphs: [
          'For twenty years, sustainable architecture was measured almost entirely by operational energy — how much a building consumed once it was occupied. That era is ending. As grids decarbonise, the carbon locked into a building’s structure and finishes now dominates its lifetime footprint.',
          'At ARCOVA we begin every project with a material audit before a single line is drawn. Concrete is used where it performs structurally and thermally; elsewhere we look to timber, stone and earth, chosen for longevity as much as for their carbon story.',
        ],
      },
      {
        heading: 'Comfort without machinery',
        paragraphs: [
          'The most sustainable building is one that needs less. Orientation, thermal mass, shading and cross-ventilation still outperform most mechanical systems, and they do so silently, without maintenance and without obsolescence.',
          'In our recent projects we have replaced conventional air-conditioning with night-flush ventilation and ground-coupled cooling, reducing mechanical plant by up to seventy per cent while improving the quality of the interior environment.',
        ],
      },
      {
        heading: 'Materials that improve with time',
        paragraphs: [
          'Sustainability and beauty are not competing agendas. A building that is loved is a building that is kept. We specify materials that develop a patina rather than degrade — oxidised steel, unlacquered brass, honed limestone, oak that darkens with light.',
          'This is the quiet argument for longevity: the greenest building is the one still standing, and still wanted, in fifty years.',
        ],
      },
    ],
  },
  {
    slug: 'designing-homes-that-adapt-to-you',
    title: 'Designing Homes That Adapt to You',
    category: 'Residential',
    date: '28 October 2026',
    readTime: '5 min read',
    image: img('1600210492486-724fe5c67fb0', 1200),
    hero: img('1600210492486-724fe5c67fb0', 2200),
    excerpt:
      'A house should change as its occupants do. On flexible plans, generous structure and rooms that earn their keep.',
    body: [
      {
        heading: 'Structure first, partitions later',
        paragraphs: [
          'The most adaptable homes are not the ones with the most gadgets; they are the ones whose structure is generous enough to be reinterpreted. A clear span, a rational column grid and a service core at the perimeter allow rooms to be added, removed or combined without touching the fabric of the building.',
          'In Edgewood Villa we designed the plan so that a ground-floor study and guest suite could become a self-contained apartment in a single weekend of work, with plumbing and services already in place.',
        ],
      },
      {
        heading: 'Rooms that earn their keep',
        paragraphs: [
          'Every square metre has a cost — to build, to heat, to clean. We audit circulation and storage obsessively, preferring a smaller number of beautifully proportioned rooms to a larger number of compromised ones.',
          'Multi-purpose is not the same as vague. A room can host dinner, work and sleep if its proportions, light and storage are designed for all three from the outset.',
        ],
      },
      {
        heading: 'Designing for decades',
        paragraphs: [
          'Thresholds without steps, wide doorways, lever handles and a bedroom on the entry level cost almost nothing at the design stage and allow a family to stay in their home for a lifetime.',
          'Adaptability is not an aesthetic compromise. Handled with care, it is simply good architecture.',
        ],
      },
    ],
  },
  {
    slug: 'smart-materials-for-a-better-tomorrow',
    title: 'Smart Materials for a Better Tomorrow',
    category: 'Materials',
    date: '9 October 2026',
    readTime: '7 min read',
    image: img('1503387762-592deb58ef4e', 1200),
    hero: img('1503387762-592deb58ef4e', 2200),
    excerpt:
      'Phase-change plaster, self-healing concrete and timber that performs like steel — a field guide to materials worth watching.',
    body: [
      {
        heading: 'From novelty to specification',
        paragraphs: [
          'The last decade has produced an extraordinary wave of new materials. The challenge for architects is no longer invention but verification: which of these products will still be performing in thirty years, and which are marketing?',
          'Our rule is simple. A new material must outperform an established one on at least two measures — carbon, durability, cost, or craft — before it enters a specification.',
        ],
      },
      {
        heading: 'Timber, engineered',
        paragraphs: [
          'Cross-laminated timber has moved decisively from experiment to mainstream. In Maple Street Residences the frame was erected in eleven weeks, with tolerances that allowed the facade to follow within days.',
          'The next frontier is hybrid structures, where timber floor plates sit on a concrete core — capturing the speed and carbon benefits of wood while satisfying the acoustic and fire requirements of taller buildings.',
        ],
      },
      {
        heading: 'The quiet revolution',
        paragraphs: [
          'Less visible, but perhaps more consequential, are the incremental improvements: low-carbon cements, bio-based insulation, mineral paints that regulate humidity.',
          'None of them will win a design award. Together they are quietly rewriting what a responsible building can be.',
        ],
      },
    ],
  },
]

export const team = [
  { initials: 'EM', name: 'Elena Marchetti', role: 'Founding Principal' },
  { initials: 'JO', name: 'Jonas Okafor', role: 'Design Director' },
  { initials: 'SK', name: 'Sofia Kaur', role: 'Head of Interiors' },
  { initials: 'DL', name: 'Daniel Lee', role: 'Construction Director' },
]

export const history = [
  { year: '2011', title: 'The studio opens', text: 'Elena Marchetti founds ARCOVA in a single room on Design Avenue, New York.' },
  { year: '2015', title: 'First major commission', text: 'The Quarry House establishes the studio’s reputation for material-led residential work.' },
  { year: '2019', title: 'Construction arm launched', text: 'Direct delivery capability added, giving clients a single point of responsibility.' },
  { year: '2023', title: 'Aurora Office Tower', text: 'The studio’s first commercial tower completes in Midtown, achieving LEED Platinum.' },
  { year: '2026', title: '320 projects and counting', text: 'A team of forty architects, builders and designers working across the United States.' },
]

export const projectTypes = [
  'Residential Architecture',
  'Commercial Architecture',
  'Interior Design',
  'Construction',
  'Project Management',
  'Other',
]

export const budgetRanges = [
  'Under $100,000',
  '$100,000–$250,000',
  '$250,000–$500,000',
  '$500,000–$1,000,000',
  'Above $1,000,000',
]
