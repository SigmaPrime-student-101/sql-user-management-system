require("dotenv").config();
const express = require("express");
const app = express();
//import the tools
const { faker } = require("@faker-js/faker");
const mysql = require("mysql2");
const port = 8080;
const path = require("path");
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));
const methodOverride = require("method-override");
app.use(methodOverride("_method"));
app.use(express.urlencoded({ extended: true }));
const { v4: uuidv4 } = require("uuid");

// Ab naya ID banane ke liye:
// let myId = uuidv4();
// console.log(myId); // Output: '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed'
//connection between node.js and mysql
const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: process.env.DB_PASSWORD,
  database: "Sigmaprime_app",
});

//Defining the data #Blueprint
let randomUser = () => {
  return [
    (name = faker.person.fullName()),
    (id = faker.string.uuid()),
    (username = faker.internet.username()),
    (email = faker.internet.email()),
    (password = faker.internet.password()),
  ];
};

app.get("/", (req, res) => {
  let q = `SELECT count(*) FROM users`;
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let count = result[0]["count(*)"];
      res.render("home.ejs", { count });
    });
  } catch (err) {
    res.render(`there is an error:`, err);
  }
});

app.get("/user", (req, res) => {
  let q = `SELECT * FROM users`;
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      res.render("show.ejs", { result });
    });
  } catch (err) {
    res.send(`there is an error:`, err);
  }
});
app.get("/user/:id/edit", (req, res) => {
  let { id } = req.params;
  let q = `SELECT * FROM users WHERE id = "${id}"`;
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0];
      console.log(user);
      res.render("edit.ejs", { user });
    });
  } catch (err) {
    res.send(err);
  }
});
//UPDATE ROUTE
app.patch("/user/:id", (req, res) => {
  let { id } = req.params;

  let { password: formPass, username: newUsername } = req.body;
  let q = `SELECT * FROM users WHERE id = "${id}"`;
  console.log("Edit route hit for ID: ", id);
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0];
      if (formPass !== user.password) {
        res.send("WRONG PASSWORD");
      } else {
        let q2 = `UPDATE users SET username='${newUsername}' WHERE id = '${id}'`;
        try {
          connection.query(q2, (err, result) => {
            res.redirect("/user");
          });
        } catch (err) {
          console.log(err);
          res.send(err);
        }
      }
    });
  } catch (err) {
    res.send(err);
  }
});

app.get("/user/new", (req, res) => {
  res.render("new.ejs");
});

app.post("/user/new", (req, res) => {
  let id = uuidv4();
  console.log(id);
  let { name, username, email, password } = req.body;
  let q = `INSERT INTO users (name, username, email, id, password) VALUES
  ('${name}', '${username}', '${email}', '${id}', '${password}')`;
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      console.log(result);
      res.redirect("/user");
    });
  } catch (err) {
    console.log(err);
    res.send(err);
  }
});

//delete route
app.get("/user/:id/delete", (req, res) => {
  let { id } = req.params;
  let q = `SELECT * FROM users WHERE id = ?`;
  connection.query(q, [id], (err, result) => {
    if (err) return res.send(err);
    let user = result[0];
    res.render("delete.ejs", { id, name: user.name });
  });
});
app.delete("/user/:id/delete", (req, res) => {
  let { id: formId } = req.params;
  let { email: formEmail, password: formPass } = req.body;
  let q = `SELECT * FROM users WHERE id = '${formId}'`;
  console.log("Delete route hit for ID: ", formId); // Isse pata chalega route trigger hua
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0];
      console.log(user);
      // user = users.filter((p) => formId !== p.id);
      if (
        formId === user.id &&
        formPass === user.password &&
        formEmail === user.email
      ) {
        let q2 = `DELETE FROM users WHERE id = '${formId}'`;
        connection.query(q2, (err, result) => {
          if (err) throw err;
          console.log(result);
          res.redirect("/user");
        });
      } else {
        // Agar details galat hain toh response bhejna zaruri hai
        res.send("Authentication Failed! Incorrect Credentials.");
      }
    });
  } catch (err) {
    console.log(err);
    res.send("User not found in DB");
  }
});
app.listen(port, () => {
  console.log("success!");
});
