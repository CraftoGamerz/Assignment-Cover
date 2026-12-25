# Semester catalogs

Replace the contents of semester-1.json through semester-8.json with a timetable, then run `npm run deploy:github`. Semester 3 is a complete example. To start from scratch use this format.

```json
{"meta": {}, "subjects": [{"id":"OS","label":"Operating System","code":"AM301"}], "schedule": {}}
```

Only the subject list is used. Names must be nonempty. Codes and abbreviations are optional. A file uploaded in the studio takes precedence on that browser until you choose Use repository file. Published files are public. Keep student information out of them.
