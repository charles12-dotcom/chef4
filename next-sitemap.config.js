/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  generateRobotsTxt: true,
  generateIndexSitemap: true,
  exclude: [
    '/api/*',
    '/auth/*',
    '/cart*',
    '/checkout*',
    '/dashboard*',
    '/merchant*',
    '/courier*',
    '/admin*',
    '/profile*',
    '/orders*',
    '/favourites*',
    '/plus*',
    '/support*',
    '/dispute*',
    '/track*',
    '/onboarding*',
    '/_not-found',
    '/500',
  ],
  robotsTxtOptions: {
    policies: [
      { userAgent: '*', allow: '/' },
      { userAgent: '*', disallow: ['/api/', '/auth/', '/cart', '/checkout', '/dashboard', '/merchant/', '/courier', '/admin', '/profile', '/orders', '/favourites', '/plus', '/support', '/dispute', '/track', '/onboarding'] },
    ],
    additionalSitemaps: [
      `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/sitemap.xml`,
    ],
  },
  transform: async (config, path) => {
    const priorityMap = {
      '/': 1.0,
      '/search': 0.8,
      '/plus': 0.7,
      '/chef/': 0.9,
      '/chefs/': 0.9,
    };

    let priority = 0.5;
    for (const [prefix, p] of Object.entries(priorityMap)) {
      if (path.startsWith(prefix)) {
        priority = p;
        break;
      }
    }

    return {
      loc: path,
      changefreq: config.changefreq,
      priority,
      lastmod: config.autoLastmod ? new Date().toISOString() : undefined,
      alternateRefs: config.alternateRefs ?? [],
    };
  },
};