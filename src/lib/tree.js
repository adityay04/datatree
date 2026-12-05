const branchDefinitions = [
  {
    id: 'net',
    name: 'Networking',
    color: '#34c7d9',
    description: 'Build the connected systems and cloud platforms that keep the digital world moving.',
    categories: ['Infrastructure'],
  },
  {
    id: 'dsa',
    name: 'DSA & Software',
    color: '#a78bfa',
    description: 'Create software, intelligent products, and useful experiences from ideas and data.',
    categories: ['Engineering', 'Data & AI', 'Design', 'Product'],
  },
  {
    id: 'sec',
    name: 'Cybersecurity',
    color: '#fb7185',
    description: 'Protect people, information, and the systems they depend on.',
    categories: ['Security'],
  },
]

export function buildCareerTree(roles) {
  return branchDefinitions.map((branch) => ({
    ...branch,
    roles: roles.filter((role) => branch.categories.includes(role.category)),
  }))
}
