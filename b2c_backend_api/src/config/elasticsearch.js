// Elasticsearch configuration — stub for Phase 1
// Will be implemented for product search

const elasticsearchConfig = {
  node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
  auth: {
    username: process.env.ELASTICSEARCH_USERNAME || '',
    password: process.env.ELASTICSEARCH_PASSWORD || '',
  },
};

export default elasticsearchConfig;
