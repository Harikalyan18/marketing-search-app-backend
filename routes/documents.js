const express = require('express');
const Document = require('../models/Document');
const router = express.Router();

// GET /api/documents - Get all documents with search and filters
router.get('/', async (req, res) => {
    try {
        const { search, category, team, fileType, page = 1, limit = 20 } = req.query;

        let query = {};

        // Search functionality
        if (search) {
            query.$text = { $search: search };
        }

        // Filter functionality
        if (category && category !== 'all') {
            query.category = category;
        }

        if (team && team !== 'all') {
            query.team = team;
        }

        if (fileType && fileType !== 'all') {
            query.fileType = fileType;
        }

        const options = {
            page: parseInt(page),
            limit: parseInt(limit),
            sort: { lastModified: -1 }
        };

        let documents;
        let totalCount;

        if (search) {
            // Use text search with sorting by score
            documents = await Document.find(query, { score: { $meta: 'textScore' } })
                .sort({ score: { $meta: 'textScore' } })
                .limit(limit * page)
                .skip((page - 1) * limit);

            totalCount = await Document.countDocuments(query);
        } else {
            documents = await Document.find(query)
                .sort({ lastModified: -1 })
                .limit(limit * page)
                .skip((page - 1) * limit);

            totalCount = await Document.countDocuments(query);
        }

        res.json({
            documents,
            totalPages: Math.ceil(totalCount / limit),
            currentPage: parseInt(page),
            totalCount
        });
    } catch (error) {
        console.error('Error fetching documents:', error);
        res.status(500).json({ message: 'Error fetching documents', error: error.message });
    }
});

// GET /api/documents/categories - Get all categories
router.get('/categories', async (req, res) => {
    try {
        const categories = await Document.distinct('category');
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching categories', error: error.message });
    }
});

// GET /api/documents/teams - Get all teams
router.get('/teams', async (req, res) => {
    try {
        const teams = await Document.distinct('team');
        res.json(teams);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching teams', error: error.message });
    }
});

// POST /api/documents - Create a new document
router.post('/', async (req, res) => {
    try {
        const document = new Document(req.body);
        await document.save();
        res.status(201).json(document);
    } catch (error) {
        res.status(400).json({ message: 'Error creating document', error: error.message });
    }
});

// GET /api/documents/recent - Get recently modified documents
router.get('/recent', async (req, res) => {
    try {
        const recentDocuments = await Document.find()
            .sort({ lastModified: -1 })
            .limit(5);
        res.json(recentDocuments);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching recent documents', error: error.message });
    }
});

// Seed initial data
router.post('/seed', async (req, res) => {
    try {
        await Document.deleteMany({});

        const sampleDocuments = [
            {
                title: 'Q4 Marketing Strategy',
                content: 'Comprehensive plan for Q4 product launches and holiday campaigns including budget allocation and timeline',
                category: 'strategy',
                team: 'brand',
                fileType: 'pdf',
                tags: ['strategy', 'planning', 'q4', 'budget'],
                url: '/documents/q4-strategy.pdf'
            },
            {
                title: 'Social Media Guidelines',
                content: 'Brand voice and social media posting standards for all teams including examples and best practices',
                category: 'guidelines',
                team: 'social',
                fileType: 'doc',
                tags: ['guidelines', 'social', 'brand-voice'],
                url: '/documents/social-guidelines.docx'
            },
            {
                title: 'Product Launch Timeline',
                content: 'Detailed schedule for the upcoming product release campaign with milestones and dependencies',
                category: 'planning',
                team: 'product',
                fileType: 'sheet',
                tags: ['timeline', 'launch', 'product'],
                url: '/documents/launch-timeline.xlsx'
            },
            {
                title: 'Brand Identity Guide',
                content: 'Complete brand colors, logos, and visual identity standards with usage examples',
                category: 'guidelines',
                team: 'brand',
                fileType: 'pdf',
                tags: ['brand', 'identity', 'logo', 'colors'],
                url: '/documents/brand-guide.pdf'
            },
            {
                title: 'Email Campaign Performance',
                content: 'Q3 results and analysis of our email marketing campaigns with insights and recommendations',
                category: 'analytics',
                team: 'growth',
                fileType: 'sheet',
                tags: ['analytics', 'email', 'performance'],
                url: '/documents/email-performance.xlsx'
            },
            {
                title: 'Content Calendar - January',
                content: 'Weekly content schedule for blog and social media posts with topics and assigned team members',
                category: 'planning',
                team: 'content',
                fileType: 'sheet',
                tags: ['content', 'calendar', 'planning'],
                url: '/documents/content-calendar-jan.xlsx'
            },
            {
                title: 'Competitor Analysis Report',
                content: 'Detailed analysis of main competitors including their marketing strategies and market positioning',
                category: 'research',
                team: 'product',
                fileType: 'pdf',
                tags: ['research', 'competitor', 'analysis'],
                url: '/documents/competitor-analysis.pdf'
            },
            {
                title: 'Customer Survey Results',
                content: 'Analysis of recent customer satisfaction survey with key insights and action items',
                category: 'analytics',
                team: 'growth',
                fileType: 'presentation',
                tags: ['survey', 'analytics', 'customer'],
                url: '/documents/customer-survey.pptx'
            }
        ];

        await Document.insertMany(sampleDocuments);
        res.json({ message: 'Sample data seeded successfully', count: sampleDocuments.length });
    } catch (error) {
        console.error('Error seeding data:', error);
        res.status(500).json({ message: 'Error seeding data', error: error.message });
    }
});

module.exports = router;