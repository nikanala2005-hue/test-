import PageMeta from '../components/PageMeta'
import PageHero from '../components/PageHero'
import { studio } from '../data/content'

const content = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Last updated: 1 December 2026',
    sections: [
      {
        heading: 'Information we collect',
        text: 'When you submit a project inquiry we collect the details you provide — your name, email address, telephone number, project location, project type, budget range and message. We do not collect any information you do not choose to send us.',
      },
      {
        heading: 'How we use your information',
        text: 'Your details are used solely to respond to your inquiry and, where a project proceeds, to prepare proposals and contracts. We never sell personal information or share it with third parties for marketing purposes.',
      },
      {
        heading: 'Storage and retention',
        text: 'Inquiries are retained for three years unless you ask us to delete them sooner. In this preview environment, inquiries are stored locally in your browser and are not transmitted to any server.',
      },
      {
        heading: 'Your rights',
        text: 'You may request a copy of the information we hold about you, ask us to correct it, or ask us to delete it at any time by writing to us at ' + studio.email + '.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    updated: 'Last updated: 1 December 2026',
    sections: [
      {
        heading: 'Use of this website',
        text: 'This website is provided for information about ARCOVA and its work. You may view, download and print pages for your own reference, but the content may not be reproduced commercially without written permission.',
      },
      {
        heading: 'Project information',
        text: 'Descriptions of completed projects, statistics and imagery are indicative. Every commission is governed by a separate written agreement setting out scope, programme, fees and responsibilities.',
      },
      {
        heading: 'Intellectual property',
        text: 'All drawings, photographs, text and marks on this site remain the property of ARCOVA or their respective licensors. Photography is used under licence.',
      },
      {
        heading: 'Contact',
        text: 'Questions about these terms may be addressed to ' + studio.email + ' or by post to ' + studio.address.join(', ') + '.',
      },
    ],
  },
}

export default function Legal({ type }) {
  const data = content[type] || content.privacy

  return (
    <>
      <PageMeta
        title={`${data.title} — ARCOVA`}
        description={`${data.title} for ARCOVA Architecture & Construction.`}
      />
      <PageHero
        label="Legal"
        title={data.title}
        description={data.updated}
        image="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2200&q=80"
      />
      <section className="bg-ivory py-16 lg:py-24">
        <div className="shell grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8 lg:col-start-3">
            <div className="space-y-10">
              {data.sections.map((section) => (
                <div key={section.heading}>
                  <h2 className="font-display text-2xl font-medium text-ink">{section.heading}</h2>
                  <p className="mt-3 text-[14px] leading-[1.85] text-ink/65">{section.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
