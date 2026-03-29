# Code Citations

## License: unknown
https://github.com/sergey-25/pern/blob/bf6078fae28ba2c74061a008b3bbd19c36bf8871/server/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/ErickMifo/Forex-Trading-Backend/blob/ab4d234e2b431cc5cbb33c125a56c1674a7d1aea/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/sergey-25/pern/blob/bf6078fae28ba2c74061a008b3bbd19c36bf8871/server/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/ErickMifo/Forex-Trading-Backend/blob/ab4d234e2b431cc5cbb33c125a56c1674a7d1aea/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/sergey-25/pern/blob/bf6078fae28ba2c74061a008b3bbd19c36bf8871/server/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/ErickMifo/Forex-Trading-Backend/blob/ab4d234e2b431cc5cbb33c125a56c1674a7d1aea/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/sergey-25/pern/blob/bf6078fae28ba2c74061a008b3bbd19c36bf8871/server/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/ErickMifo/Forex-Trading-Backend/blob/ab4d234e2b431cc5cbb33c125a56c1674a7d1aea/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/sergey-25/pern/blob/bf6078fae28ba2c74061a008b3bbd19c36bf8871/server/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/ErickMifo/Forex-Trading-Backend/blob/ab4d234e2b431cc5cbb33c125a56c1674a7d1aea/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/sergey-25/pern/blob/bf6078fae28ba2c74061a008b3bbd19c36bf8871/server/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/ErickMifo/Forex-Trading-Backend/blob/ab4d234e2b431cc5cbb33c125a56c1674a7d1aea/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/sergey-25/pern/blob/bf6078fae28ba2c74061a008b3bbd19c36bf8871/server/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/ErickMifo/Forex-Trading-Backend/blob/ab4d234e2b431cc5cbb33c125a56c1674a7d1aea/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/ErickMifo/Forex-Trading-Backend/blob/ab4d234e2b431cc5cbb33c125a56c1674a7d1aea/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/sergey-25/pern/blob/bf6078fae28ba2c74061a008b3bbd19c36bf8871/server/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/ErickMifo/Forex-Trading-Backend/blob/ab4d234e2b431cc5cbb33c125a56c1674a7d1aea/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```


## License: unknown
https://github.com/sergey-25/pern/blob/bf6078fae28ba2c74061a008b3bbd19c36bf8871/server/index.js

```
**src/utils/qrGenerator.js:**
```javascript
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

async function generateQR(uid) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const qrContent = `http://localhost:3000/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(uploadsDir, fileName);

  await QRCode.toFile(filePath, qrContent, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 300
  });

  return `/uploads/${fileName}`;
}

module.exports = generateQR;
```

**src/controllers/droneController.js:**
```javascript
const pool = require('../db');
const generateUID = require('../utils/uidGenerator');
const generateQR = require('../utils/qrGenerator');

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const dgca_code = manufacturerResult.rows[0].dgca_code;
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID('IN', dgca_code, model_name, year);

    const qrCodeUrl = await generateQR(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_code_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { registerDrone };
```

**src/routes/publicRoutes.js:**
```javascript
const express = require('express');
const router = express.Router();
const pool = require('../models/db');

router.get('/uav/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    const result = await pool.query(
      'SELECT uid, model_name, manufacture_date, uin_number, status FROM drones WHERE uid = $1',
      [uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
```

**src/app.js:**
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health
```

