const nextConfig = {
    async redirects() {
        return [
            {
                source: '/blog',
                destination: '/writing',
                permanent: true,
            },
            {
                source: '/blog/:path*',
                destination: '/writing/:path*',
                permanent: true,
            },
        ]
    },
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'firebasestorage.googleapis.com',
            },
        ],
    },
}

module.exports = nextConfig
