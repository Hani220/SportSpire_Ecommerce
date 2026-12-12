const jsonServer = require("json-server");
const auth = require("json-server-auth");

const app = jsonServer.create();
const router = jsonServer.router("data/db.json");

app.db = router.db;

app.use(jsonServer.defaults({ static: "./" }));
app.use(auth);
app.use(router);

app.listen(3000, () => console.log("API running on http://localhost:3000"));
