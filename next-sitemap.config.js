/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  generateRobotsTxt: true,
  generateIndexSitemap: false, // 단일 sitemap.xml 파일로 생성
  sitemapSize: 7000,

  // robots.txt 설정
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard', '/api', '/auth'], // 인증 필요한 페이지 제외
      },
    ],
    additionalSitemaps: [
      `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/sitemap.xml`,
    ],
  },

  // 제외할 경로 (인증 필요한 페이지만)
  exclude: [
    '/dashboard',
    '/dashboard/*',
    '/api/*',
    '/auth/*',
    '/simple', // 테스트 페이지
  ],

  // 변경 빈도 및 우선순위 설정
  transform: async (config, path) => {
    // 기본 설정
    let priority = 0.7
    let changefreq = 'weekly'

    // 경로별 우선순위 조정
    if (path === '/') {
      priority = 1.0
      changefreq = 'daily'
    } else if (path === '/login' || path === '/signup') {
      priority = 0.8
      changefreq = 'monthly'
    }

    return {
      loc: path,
      changefreq,
      priority,
      lastmod: new Date().toISOString(),
    }
  },
}
