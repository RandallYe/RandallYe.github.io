// Single source for identity links shared by the hero, About page and structured data.
export const orcid = '0000-0003-2460-7926';

export const profiles = {
  orcid: { label: 'ORCID', url: `https://orcid.org/${orcid}` },
  github: { label: 'GitHub', url: 'https://github.com/RandallYe' },
  scholar: { label: 'Google Scholar', url: 'https://scholar.google.com/citations?hl=en&user=PbLkCR8AAAAJ' },
  dblp: { label: 'DBLP', url: 'https://dblp.org/pid/193/5774.html' },
  linkedin: { label: 'LinkedIn', url: 'https://www.linkedin.com/in/randallye' },
} as const;

/** schema.org Person for the homepage. Built from facts already stated on the site. */
export const personJsonLd = (siteUrl: string, imageUrl: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': `${siteUrl}#person`,
  name: 'Kangfeng Ye',
  alternateName: 'Randall Ye',
  url: siteUrl,
  image: imageUrl,
  identifier: { '@type': 'PropertyValue', propertyID: 'ORCID', value: orcid },
  jobTitle: 'Formal Methods Engineer',
  worksFor: { '@type': 'Organization', name: 'IOG', url: 'https://iog.io/' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of York' },
  knowsAbout: ['Formal methods', 'Concurrent and distributed systems', 'Agda', 'Unifying Theories of Programming', 'Circus', 'CSP', 'Refinement checking', 'Model checking', 'Theorem proving', 'Isabelle/HOL', 'Probabilistic verification'],
  sameAs: Object.values(profiles).map(profile => profile.url),
});
