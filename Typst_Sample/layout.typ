#import "@preview/fontawesome:0.6.0": *

// Constants
#let list-separator = [,#h(0.4em)]
#let entry-space = v(0.8em)

// Helpers
#let section-title(title) = [
  #v(1em)
  #grid(
    columns: (auto, 1fr),
    align: (left, bottom),
    
    [= #text(size: 16pt, weight: 600)[#title]],
    line(start: (0% + 5pt, 0%), end: (100%, 0%))
  )
  
]

#let titled-entries(
  title: "",
  entries: (),
  heading-field: "",
  org-field: "",
  loc-field: "",
  date-field: "",
  desc-field: ""
) = [
  #section-title[#title]

  #for (i, entry) in entries.enumerate() [
    #block(breakable: false)[
      #if i > 0 [ #entry-space ]

      #grid(
        columns: (auto, 1fr),
        align: (left, right),
        row-gutter: .8em,

        [== #text(size: 12pt, weight: "semibold")[#entry.at(heading-field)]],
        [#text(style: "italic")[#entry.at(date-field)]],
        entry.at(org-field),
        entry.at(loc-field),
      )

      #v(0.2em)
      #list(..entry.at(desc-field))
    ]
  ]
]

// Layout part render functions
#let render-name(
  name
) = [
  = #text(size: 26pt, weight: "semibold")[#name]
  #v(.5em)
]

#let render-contact(
  contact
) = [

  #let (address, phone, email, linkedin) = contact
  
  #let phone-link = [
    #link("tel:" + phone)[#phone]
  ]
  
  #let email-link = [
    #link("mailto:" + email)[#email]
  ]

  #let linkedin-link = [
    #link("https://linkedin.com/in/" + linkedin)[#fa-icon("linkedin") #linkedin]
  ]

  #let links = (
    phone-link,
    email-link,
    linkedin-link
  ).join(
    [#h(0.5em)|#h(0.5em)]
  )

  #address #h(1fr) #links
]

#let render-summary(summary) = [
  #v(1em)
  #par(
    text(size: 11pt, style: "italic")[#summary],
    justify: true)
]

#let render-expertise(expertise) = [
  #section-title[Areas of Expertise]

  #par(expertise.join(list-separator))
]

#let render-skills(skills) = [
  #section-title[Skills]

  #grid(
    columns: (auto, 1fr),
    align: (right, left),
    column-gutter: 1em,
    row-gutter: 1em,

    ..skills
      .map(skill => (
        text(weight: "semibold")[#skill.category],
        skill.skill-list.join(list-separator)
      ))
      .flatten()
  )
]

#let render-experience(experience) = [
  #titled-entries(
    title: "Professional Experience",
    entries: experience,
    heading-field: "title",
    org-field: "organization",
    date-field: "dates",
    loc-field: "location",
    desc-field: "descriptions"
  )
]

#let render-education(education) = [
  #titled-entries(
    title: "Education",
    entries: education,
    heading-field: "degree",
    org-field: "institution",
    date-field: "dates",
    loc-field: "location",
    desc-field: "descriptions"
  )
]

// Main document layout
#let resume(
  name: "",
  contact: (),
  summary: "",
  expertise: (),
  skills: (),
  experience: (),
  education: (),
) = [
  #set document(
    author: name,
    title: "Resume " + name,
  )

  #set text(
    font: "Roboto",
    size: 10pt,
    // Disable ligatures for ATS
    ligatures: false)
  
  #set page(
    paper: "us-letter",
    margin: (x: 2cm, y: 2cm)
  )

  #render-name(name)
  
  #render-contact(contact)
    
  #render-summary(summary)

  #render-expertise(expertise)

  #render-skills(skills)

  #render-experience(experience)

  #render-education(education)
]
