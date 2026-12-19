export const mockBugs = [
  {
    id: 'BUG-101',
    title: 'Checkout button unresponsive on iOS Safari',
    description:
      'Tapping the checkout button on iOS Safari 17+ does not trigger form submission. Reproduced consistently on iPhone 14 and iPhone 15.',
    priority: 'Critical',
    status: 'Open',
    reporter: 'Priyanshu',
    assignee: 'Aarav Sharma',
    createdAt: '2026-11-24T10:15:00.000Z',
    updatedAt: '2026-11-24T10:15:00.000Z',
  },
  {
    id: 'BUG-102',
    title: 'Profile avatar upload triggers 500 error',
    description:
      'Uploading a PNG image larger than 2 MB on the profile settings page returns a 500 Internal Server Error instead of resizing or showing a validation message.',
    priority: 'High',
    status: 'In Progress',
    reporter: 'Neha Verma',
    assignee: 'Priyanshu',
    createdAt: '2026-11-23T14:40:00.000Z',
    updatedAt: '2026-11-24T09:05:00.000Z',
  },
  {
    id: 'BUG-103',
    title: 'Search bar resets when sorting table columns',
    description:
      'Entering a search query and then clicking any column header to sort clears the search input and shows the full unfiltered bug list.',
    priority: 'Medium',
    status: 'Open',
    reporter: 'Rohan Patel',
    assignee: null,
    createdAt: '2026-11-22T08:30:00.000Z',
    updatedAt: '2026-11-22T08:30:00.000Z',
  },
  {
    id: 'BUG-104',
    title: 'Dark mode toggle flicker on initial page load',
    description:
      'When dark mode is enabled, refreshing the page briefly flashes the light theme for about 200ms before switching back to dark mode.',
    priority: 'Low',
    status: 'Resolved',
    reporter: 'Ananya Iyer',
    assignee: 'Aarav Sharma',
    createdAt: '2026-11-21T16:20:00.000Z',
    updatedAt: '2026-11-23T11:45:00.000Z',
  },
  {
    id: 'BUG-105',
    title: 'Email notification template has broken footer link',
    description:
      'The unsubscribe link in weekly digest emails points to a staging URL and returns a 404 page for recipients.',
    priority: 'Low',
    status: 'Closed',
    reporter: 'Priyanshu',
    assignee: 'Neha Verma',
    createdAt: '2026-11-19T12:00:00.000Z',
    updatedAt: '2026-11-20T17:10:00.000Z',
  },
];
