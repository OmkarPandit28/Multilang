const router = require('express').Router();

router.get('/', async (req, res) => {
  const db = req.app.locals.db;
  try {
    const r = await db.query('SELECT * FROM internships ORDER BY created_at DESC');
    res.json({ success: true, internships: r.rows });
  } catch {
    res.json({
      success: true,
      internships: [
        { id:1, title:'Frontend Developer Intern', company:'TechCorp', location:'Remote', stipend:'$800/mo', type:'remote', duration:'3 months', skills:['React','CSS','JavaScript'], description:'Build modern UIs.' },
        { id:2, title:'Data Science Intern', company:'DataHub', location:'New York', stipend:'$1200/mo', type:'onsite', duration:'6 months', skills:['Python','ML','SQL'], description:'Work on ML pipelines.' },
        { id:3, title:'Backend Engineer Intern', company:'StartupXYZ', location:'San Francisco', stipend:'$1000/mo', type:'hybrid', duration:'4 months', skills:['Node.js','PostgreSQL'], description:'Build REST APIs.' },
        { id:4, title:'UI/UX Design Intern', company:'DesignStudio', location:'Remote', stipend:'$600/mo', type:'remote', duration:'3 months', skills:['Figma','Sketch'], description:'Create user experiences.' },
        { id:5, title:'Mobile Developer Intern', company:'AppWorks', location:'Austin', stipend:'$900/mo', type:'hybrid', duration:'5 months', skills:['React Native','Swift'], description:'Build mobile apps.' },
        { id:6, title:'DevOps Intern', company:'CloudBase', location:'Seattle', stipend:'$1100/mo', type:'onsite', duration:'6 months', skills:['AWS','Kubernetes'], description:'Automate infrastructure.' },
      ]
    });
  }
});

module.exports = router;
