const SectionSelector = ({ selectedSection, setSelectedSection }) => {
  const sections = [
    { id: 'all', name: 'All Sections' },
    { id: 'grade1', name: 'Grade 1' },
    { id: 'grade2', name: 'Grade 2' },
    { id: 'grade3', name: 'Grade 3' },
    { id: 'grade4', name: 'Grade 4' },
    { id: 'grade5', name: 'Grade 5' }
  ]

  return (
    <div className="flex items-center space-x-2">
      <label htmlFor="section-select" className="text-sm font-medium text-gray-700 dark:text-gray-300">
        Section:
      </label>
      <select
        id="section-select"
        value={selectedSection}
        onChange={(e) => setSelectedSection(e.target.value)}
        className="rounded-2xl border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
      >
        {sections.map((section) => (
          <option key={section.id} value={section.id}>
            {section.name}
          </option>
        ))}
      </select>
    </div>
  )
}

export default SectionSelector