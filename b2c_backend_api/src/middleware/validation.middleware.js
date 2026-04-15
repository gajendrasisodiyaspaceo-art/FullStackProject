export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (!result.success) {
    const details = result.error.issues.map((e) => ({
      field: e.path.slice(1).join('.'),
      message: e.message,
    }));

    return res.status(400).json({
      success: false,
      error: {
        code: 'VAL_001',
        message: 'Validation failed',
        details,
      },
    });
  }

  // Replace req data with parsed (cleaned) values
  if (result.data.body) req.body = result.data.body;
  // Express v5: req.query is a read-only getter, override with defineProperty
  if (result.data.query) {
    Object.defineProperty(req, 'query', {
      value: result.data.query,
      writable: true,
      configurable: true,
    });
  }
  if (result.data.params) {
    Object.assign(req.params, result.data.params);
  }

  next();
};
