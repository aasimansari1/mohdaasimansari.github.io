/*
 * Aasim's AI Assistant: a chat widget for the portfolio.
 *
 * With API_URL set, questions go to the backend (the aasim-portfolio-chat-api
 * project on Vercel), which asks Claude using Aasim's profile, so it understands
 * any question. If API_URL is empty or the backend cannot be reached, the
 * built-in keyword answers below are used, so the chat always works.
 *
 * To update the offline answers, edit the PROFILE / TOPICS data below.
 */
(function () {
	'use strict';

	/* ---------------------------------------------------------------
	 * 0. AI BACKEND
	 *    After deploying the backend, put its address here, for example:
	 *    'https://aasim-portfolio-chat-api.vercel.app/api/chat'
	 * ------------------------------------------------------------- */
	var API_URL = (typeof window !== 'undefined' && window.AASIM_CHAT_API_URL) || '';
	var API_TIMEOUT_MS = 90000; // web searches can take a while

	/* ---------------------------------------------------------------
	 * 1. PROFILE DATA (taken from the portfolio page)
	 * ------------------------------------------------------------- */
	var LINKS = {
		linkedin: 'https://www.linkedin.com/in/mohdaasimansari/',
		github: 'https://github.com/aasimansari1',
		email: 'mohdaasimansari2003@gmail.com',
		resume: 'https://drive.google.com/file/d/1tm-pyCWOhEqmw44GGa3XusFrINdJTzXf/view?usp=drive_link',
		kaggle: 'https://www.kaggle.com/aasim2003'
	};

	function ext(url, text) {
		return '<a href="' + url + '" target="_blank" rel="noopener">' + text + '</a>';
	}
	var MAIL = '<a href="mailto:' + LINKS.email + '">' + LINKS.email + '</a>';

	// Core skills (the page shows no levels).
	var SKILLS = [
		{ name: 'Python', keys: ['python'] },
		{ name: 'SQL', keys: ['sql'] },
		{ name: 'Git & GitHub', keys: ['git', 'version control'] },
		{ name: 'Data Science', keys: ['data science'] },
		{ name: 'Machine Learning', keys: ['machine learning', 'ml'] },
		{ name: 'Power BI', keys: ['power bi', 'powerbi'] },
		{ name: 'Statistics', keys: ['statistics', 'stats', 'statistical'] },
		{ name: 'Generative AI', keys: ['generative ai', 'gen ai', 'genai', 'llm', 'llms'] },
		{ name: 'Agentic AI', keys: ['agentic ai', 'agentic', 'ai agent', 'ai agents'] },
		{ name: 'Deep Learning', keys: ['deep learning', 'neural network', 'neural networks'] }
	];

	// Tools and other skills listed on the page.
	var TOOLS = [
		['Jupyter Notebook', ['jupyter']], ['Google Colab', ['colab']], ['VS Code', ['vs code', 'vscode']],
		['Anaconda', ['anaconda']], ['MySQL', ['mysql']], ['MongoDB', ['mongodb', 'mongo']],
		['Tableau', ['tableau']], ['Docker', ['docker']], ['FastAPI', ['fastapi']],
		['Streamlit', ['streamlit']], ['TensorFlow', ['tensorflow']], ['PyTorch', ['pytorch']],
		['Scikit-learn', ['scikit learn', 'scikit', 'sklearn']], ['Pandas', ['pandas']], ['NumPy', ['numpy']],
		['Hugging Face', ['hugging face', 'huggingface']], ['LangChain', ['langchain']],
		['LangGraph', ['langgraph']], ['LlamaIndex', ['llamaindex', 'llama index']],
		['OpenAI API', ['openai']], ['Ollama', ['ollama']], ['ChromaDB', ['chromadb', 'chroma']],
		['FAISS', ['faiss']], ['MLflow', ['mlflow']], ['Apache Spark', ['spark', 'pyspark']],
		['Databricks', ['databricks']], ['AWS', ['aws', 'amazon web services']], ['Azure', ['azure']],
		['GCP', ['gcp', 'google cloud']], ['Microsoft Excel', ['excel']],
		['RAG', ['rag', 'retrieval augmented']], ['Prompt Engineering', ['prompt engineering', 'prompting']],
		['Data Visualization', ['data visualization', 'visualization', 'matplotlib', 'seaborn']],
		['Model Deployment', ['deployment', 'deploy']], ['API Integration', ['api integration', 'rest api', 'apis']]
	];

	// Technologies that appear only in a job or project description.
	var CONTEXT_SKILLS = [
		[['html', 'css', 'javascript', 'js', 'react', 'reactjs', 'frontend', 'front end', 'web development'],
			'Aasim used <b>HTML, CSS, JavaScript and React.js</b> as a Web Developer at TechnoHacks (2024–2025), where he built responsive websites and worked with REST APIs. He also built the React front ends of his SmartCity Analytics Platform and Sales Forecasting System.'],
		[['nextjs', 'next js', 'typescript', 'tailwind'],
			'Aasim used <b>Next.js 14, TypeScript and Tailwind CSS</b> to build ' + ext('https://resume.technobites.tech/', 'Veltrix Resume') + ', a resume builder with 40 ATS-friendly templates and PDF export.'],
		[['time series', 'forecasting'],
			'Yes. Aasim built a <b>Sales Forecasting System</b> with five ML models, and a stock price prediction model using time series analysis.'],
		[['nlp', 'natural language'],
			'Yes. NLP is part of Aasim\'s skill set, along with LLMs, RAG and AI agents (LangChain, LangGraph, LlamaIndex, Hugging Face).']
	];

	// GitHub numbers: the live ones the stats strip shows (js/gh-stats.js), or recent ones.
	function ghStats() {
		var d = { public_repos: 55, stars: 534, followers: 2152 };
		try {
			var saved = JSON.parse(sessionStorage.getItem('gh-stats-aasimansari1') || 'null');
			if (saved) d = saved;
		} catch (e) {}
		return d.public_repos.toLocaleString('en-US') + ' public repositories, ' +
			d.stars.toLocaleString('en-US') + ' stars, ' +
			d.followers.toLocaleString('en-US') + ' followers';
	}

	var PROJECTS_HTML =
		'Here are Aasim\'s featured projects:' +
		'<ul>' +
		'<li><b>SmartCity Analytics Platform</b>: AI-powered full-stack urban data analytics (Python, FastAPI, React, Scikit-learn). ' + ext('https://smart-city-analytics-platform.onrender.com/login', 'Live') + ' · ' + ext('https://github.com/aasimansari1/smart-city-analytics-platform', 'Code') + '</li>' +
		'<li><b>Sales Forecasting System</b>: five ML models, anomaly detection, RFM segmentation (Python, FastAPI, React, XGBoost, Prophet, LSTM). ' + ext('https://salescast-ai.onrender.com/dashboard', 'Live') + ' · ' + ext('https://github.com/aasimansari1/Sales-Forecasting-System', 'Code') + '</li>' +
		'<li><b>AI-Powered Job Salary Estimator</b>: ML salary prediction app (Python, Streamlit, XGBoost, LightGBM). ' + ext('https://ai-powered-job-salary-estimator-5xngxaqnvtahas44bsxbys.streamlit.app/', 'Live') + ' · ' + ext('https://github.com/aasimansari1/AI-Powered-Job-Salary-Estimator', 'Code') + '</li>' +
		'<li><b>Veltrix Resume</b>: resume builder (Next.js 14, TypeScript, Tailwind CSS). ' + ext('https://resume.technobites.tech/', 'Live') + '</li>' +
		'<li><b>Password Strength Checker</b> in Python. ' + ext('https://github.com/aasimansari1/Python-Project/blob/71014378bdfe414de7b8dba5925c83d3fe61a7db/Password.py', 'Code') + '</li>' +
		'</ul>' +
		'He has completed 25+ projects in total. See full details in the <a href="#project-section">Projects section</a>, or more on ' + ext(LINKS.github, 'GitHub') + '.';

	/* ---------------------------------------------------------------
	 * 2. TOPICS: keywords -> answer
	 *    A keyword is 'word', 'a phrase', or ['word', weight].
	 *    Default weight: 2 for a word, 3 for a phrase.
	 * ------------------------------------------------------------- */
	var TOPICS = [
		{
			id: 'greeting',
			kw: [['hi', 1], ['hello', 1], ['hey', 1], ['hii', 1], ['namaste', 1], ['salam', 1], ['assalamualaikum', 1], 'good morning', 'good evening', 'good afternoon'],
			a: 'Hello! 👋 I\'m Aasim\'s AI assistant. Ask me about his skills, projects, experience, education, or how to contact him.'
		},
		{
			id: 'thanks',
			kw: ['thanks', 'thank', 'thankyou', 'shukriya', 'dhanyavad', ['great', 1], ['nice', 1], ['awesome', 1], ['ok', 1], ['okay', 1]],
			a: 'You\'re welcome! 😊 Anything else you\'d like to know about Aasim?'
		},
		{
			id: 'bye',
			kw: ['bye', 'goodbye', 'see you', 'good night'],
			a: 'Goodbye! 👋 If you\'d like to reach Aasim, email ' + MAIL + ' or connect on ' + ext(LINKS.linkedin, 'LinkedIn') + '.'
		},
		{
			id: 'bot',
			kw: ['who are you', 'what are you', 'are you ai', 'are you real', 'are you human', 'are you a bot', ['bot', 2], 'chatbot', 'chatgpt', 'your name', 'what can you do', ['help', 2]],
			a: 'I\'m an AI assistant built into the portfolio of <b>Mohd Aasim Ansari</b>. I answer questions from his profile: skills, projects, experience, education, resume and contact details. I only know what is in his profile.'
		},
		{
			id: 'about',
			kw: [['about', 1], 'yourself', 'himself', 'introduce', 'introduction', 'intro', 'who is', 'bio', 'summary', 'overview', ['aasim', 1], 'kaun', 'tell me about aasim', 'about him', 'about you', 'background'],
			a: '<b>Mohd Aasim Ansari</b> is a Data Scientist and final-year B.Tech Computer Science &amp; Engineering student at JNTUH, Hyderabad (graduating 2027). He describes himself as a <b>Data Scientist, Critical Thinker and Problem Solver</b>.' +
				'<br><br>His focus is <b>Full Stack Data Science with Generative AI and Agentic AI</b>: Python, SQL, Machine Learning, LLMs, AI agents and Power BI. He has completed 25+ projects and loves solving business problems and uncovering hidden data stories.' +
				'<br><br>He was born and brought up in Uttar Pradesh, India.'
		},
		{
			id: 'age',
			kw: ['age', 'how old', 'years old', 'born', 'birthday', 'umar'],
			a: 'Aasim is 21 years old (as stated on his profile). He was born and brought up in Uttar Pradesh, India.'
		},
		{
			id: 'location',
			kw: ['location', 'located', 'address', 'city', 'hyderabad', 'live', 'lives', 'living', 'based', 'where are you from', 'where is he from', 'hometown', 'native', 'country', 'uttar pradesh', 'relocate', 'kahan'],
			a: 'Aasim is based in <b>Hyderabad, Telangana, India</b>. He is originally from Uttar Pradesh.'
		},
		{
			id: 'education',
			kw: ['education', 'study', 'studies', 'studying', 'studied', 'college', 'university', 'degree', 'btech', 'b tech', 'jntuh', 'jntu', 'graduate', 'graduation', 'graduating', 'qualification', 'cgpa', 'grade', 'school', 'schooling', 'student', 'padhai', 'academic'],
			a: '<b>Education</b>' +
				'<ul>' +
				'<li><b>B.Tech, Computer Science &amp; Engineering</b>, Jawaharlal Nehru Technological University, Hyderabad (2023–2027). Grade: First class with distinction. Currently in final year.</li>' +
				'<li><b>Higher Secondary</b>, Theosophical Inter College (2021–2022), Science with Computers.</li>' +
				'</ul>'
		},
		{
			id: 'experience',
			kw: ['experience', 'experiences', 'work', 'worked', 'working', 'job', 'jobs', 'company', 'companies', 'internship', 'intern', 'career', 'employment', 'employer', 'professional', 'current role', 'kaam', 'dentsu', 'data scientist'],
			a: '<b>Experience</b>' +
				'<ul>' +
				'<li><b>Data Scientist</b> (2026–Present) at a CXM and media company that is part of Dentsu International. He cleans and analyzes data with Pandas and NumPy, builds regression and classification models with Scikit-learn, and creates dashboards in Power BI for non-technical stakeholders.</li>' +
				'<li><b>Web Developer</b>, TechnoHacks (2024–2025). Built responsive websites with HTML, CSS, JavaScript and React.js, worked with REST APIs, and cut page load time by 30%.</li>' +
				'</ul>' +
				'<a href="#resume-section">See the Resume section</a> for details.'
		},
		{
			id: 'technohacks',
			kw: [['technohacks', 4], ['web developer', 4]],
			a: 'Aasim worked as a <b>Web Developer at TechnoHacks</b> (2024–2025). He helped build responsive websites with HTML, CSS, JavaScript and React.js, worked on REST APIs for dynamic content, reduced load time by 30%, and collaborated with designers and senior developers on UI/UX consistency.'
		},
		{
			id: 'skills',
			kw: ['skill', 'skills', 'expertise', 'expert', 'proficient', 'proficiency', 'good at', 'strong', 'strength', 'strengths', 'tech stack', 'stack', 'technologies', 'technology', 'tools', 'tool', 'programming', 'languages he knows', 'frameworks', 'libraries', 'know', 'knows'],
			// Same groups as the Skills & Expertise section on the page.
			a: '<b>Aasim\'s Skills &amp; Expertise</b>' +
				'<ul>' +
				'<li><b>Languages &amp; Notebooks:</b> Python, SQL, Jupyter, Google Colab, Anaconda</li>' +
				'<li><b>Data Analysis &amp; Visualization:</b> Pandas, NumPy, Matplotlib, Seaborn, Power BI, Tableau, Excel</li>' +
				'<li><b>Machine Learning &amp; Deep Learning:</b> Scikit-learn, TensorFlow, PyTorch, MLflow</li>' +
				'<li><b>Generative &amp; Agentic AI:</b> Hugging Face, LangChain, LangGraph, LlamaIndex, OpenAI API, Ollama, ChromaDB, FAISS, Gemini, Vertex AI</li>' +
				'<li><b>Databases &amp; Big Data:</b> MySQL, MongoDB, Apache Spark, Databricks, Microsoft Fabric</li>' +
				'<li><b>Deployment, Cloud &amp; Tools:</b> FastAPI, Streamlit, Docker, AWS, Azure, Google Cloud, Oracle Cloud (OCI), Git, GitHub, VS Code</li>' +
				'</ul>' +
				'<a href="#skills-section">See the Skills section</a> for the full overview.'
		},
		{
			id: 'projects',
			kw: ['project', 'projects', 'portfolio', 'built', 'build', 'made', 'created', 'developed', 'apps', 'demo', 'demos', 'best work', 'his work', 'kya banaya'],
			a: PROJECTS_HTML
		},
		{
			id: 'p-smartcity',
			kw: [['smart city', 5], ['smartcity', 5], ['traffic', 3], ['pollution', 3], ['urban', 3]],
			a: '<b>SmartCity Analytics Platform</b>: an AI-powered full-stack platform that collects, analyzes and visualizes urban data: traffic congestion, air pollution, public transportation and energy consumption.<br><br>' +
				'<b>Built with:</b> Python, FastAPI, React, Scikit-learn, Tailwind CSS, SQLite and Leaflet maps.<br>' +
				'<b>Highlights:</b> live traffic, pollution, transport and energy dashboards; ML forecasts (traffic: Random Forest, R² 0.957; air quality: Gradient Boosting, R² 0.952); smart alerts, an AI chatbot, an admin panel and secure login.<br><br>' +
				'<b>Case study:</b> city data on traffic, air, transport and energy usually sits in separate systems, so he built one platform that brings it together, with models trained on 30 days of city data (7,200+ records per module). The result is a live platform with forecasts at R² 0.957 (traffic) and 0.952 (air quality). It taught him how to take models beyond a notebook: serving them through an API and showing them on maps and charts.<br><br>' +
				ext('https://smart-city-analytics-platform.onrender.com/login', 'Open live app') + ' · ' + ext('https://github.com/aasimansari1/smart-city-analytics-platform', 'View code')
		},
		{
			id: 'p-sales',
			kw: [['sales', 4], ['forecast', 3], ['salescast', 5], ['rfm', 4], ['inventory', 3], ['anomaly', 3]],
			a: '<b>Sales Forecasting System</b>: an AI-powered full-stack sales forecasting platform with five ML models, interactive analytics, anomaly detection, inventory management and RFM customer segmentation.<br><br>' +
				'<b>Built with:</b> Python, FastAPI, React, XGBoost, Prophet, LSTM, PostgreSQL and Docker.<br>' +
				'<b>Highlights:</b> train and compare Linear Regression, XGBoost, ARIMA, Prophet or LSTM; seasonality and Isolation Forest anomaly detection; reorder points and safety stock; RFM segments; reports with RMSE, MAE, R² and MAPE; CSV/XLSX upload.<br><br>' +
				'<b>Case study:</b> businesses need to forecast demand and spot unusual sales, which raw spreadsheets can\'t do. The platform turns an uploaded file into forecasts, safety stock, reorder points and customer segments, comparing five models on the same metrics. The lesson: different models win on different data, so compare them instead of picking one in advance.<br><br>' +
				ext('https://salescast-ai.onrender.com/dashboard', 'Open live app') + ' · ' + ext('https://github.com/aasimansari1/Sales-Forecasting-System', 'View code')
		},
		{
			id: 'p-salary',
			kw: [['salary estimator', 6], ['salary prediction', 6], ['job salary', 6], ['estimator', 4]],
			a: '<b>AI-Powered Job Salary Estimator</b>: a data science application that predicts annual salaries with machine learning. No sign-up needed, predictions are instant.<br><br>' +
				'<b>Built with:</b> Python, Streamlit, Scikit-learn, XGBoost, LightGBM and Plotly.<br>' +
				'<b>Highlights:</b> predictions from 11 job factors with a salary range and confidence; four models compared (Ridge, Random Forest, XGBoost, LightGBM) with R², MAE, RMSE and 5-fold CV; career insights; PDF/CSV export.<br><br>' +
				ext('https://ai-powered-job-salary-estimator-5xngxaqnvtahas44bsxbys.streamlit.app/', 'Open live app') + ' · ' + ext('https://github.com/aasimansari1/AI-Powered-Job-Salary-Estimator', 'View code')
		},
		{
			id: 'p-veltrix',
			kw: [['veltrix', 6], ['resume builder', 6], ['ats', 3]],
			a: '<b>Veltrix Resume</b>: a premium A4 resume builder built with Next.js 14, TypeScript and Tailwind CSS. It has live preview, 40 ATS-friendly templates, photo upload, dark mode and PDF export with clickable links, all in the browser.<br><br>' +
				ext('https://resume.technobites.tech/', 'Open live app')
		},
		{
			id: 'p-password',
			kw: [['password', 5]],
			a: '<b>Password Strength Checker (Python)</b>: a Python application that assesses password strength based on length, uppercase and lowercase letters, digits and special characters.<br><b>Built with:</b> Python.<br><br>' +
				ext('https://github.com/aasimansari1/Python-Project/blob/71014378bdfe414de7b8dba5925c83d3fe61a7db/Password.py', 'View code')
		},
		{
			id: 'p-personal',
			kw: [['stock', 4], ['churn', 4], ['recommendation', 4], ['recommender', 4], ['movie', 4]],
			a: 'Aasim\'s personal data science projects include:' +
				'<ul>' +
				'<li><b>Stock Price Prediction</b>: a predictive model using time series analysis.</li>' +
				'<li><b>Customer Churn Analysis</b>: customer behavior analysis to find retention strategies.</li>' +
				'<li><b>Movie Recommendation System</b>: a recommender built with collaborative filtering.</li>' +
				'</ul>'
		},
		{
			id: 'contact',
			kw: ['contact', 'email', 'mail', 'gmail', 'reach', 'connect', 'message', 'phone', 'number', 'call', 'whatsapp', 'talk', 'get in touch', 'sampark'],
			a: 'You can reach Aasim here:' +
				'<ul>' +
				'<li>Email: ' + MAIL + '</li>' +
				'<li>' + ext(LINKS.linkedin, 'LinkedIn') + '</li>' +
				'<li><a href="#get-in-touch">Send a message with the form on this page</a></li>' +
				'</ul>'
		},
		{
			id: 'social',
			kw: ['linkedin', 'github', 'kaggle', 'social', 'socials', 'profile link', 'profiles', 'repo', 'repos', 'repository', 'repositories', 'contributions', 'stars', 'followers', 'github stats'],
			a: function () {
				return 'Find Aasim online:' +
					'<ul>' +
					'<li>' + ext(LINKS.linkedin, 'LinkedIn') + '</li>' +
					'<li>' + ext(LINKS.github, 'GitHub') + ': ' + ghStats() + ', 2,260+ contributions</li>' +
					'<li>' + ext(LINKS.kaggle, 'Kaggle') + '</li>' +
					'</ul>';
			}
		},
		{
			id: 'resume',
			kw: [['resume', 3], ['cv', 3], 'curriculum vitae', ['download', 2], 'biodata'],
			a: 'You can view and download Aasim\'s resume here: ' + ext(LINKS.resume, '📄 Open Resume') + '. On the page, the <a href="#resume-section">Resume section</a> has a <b>View Resume</b> button that shows it in a pop-up without leaving the site.'
		},
		{
			id: 'hire',
			kw: ['hire', 'hiring', 'recruit', 'recruiter', 'available', 'availability', 'open to work', 'opportunity', 'opportunities', 'freelance', 'why should', 'fit for', 'suitable', 'join', 'vacancy', 'opening', 'role for', 'looking for'],
			a: 'Aasim is a strong fit for data and AI roles:' +
				'<ul>' +
				'<li>Hands-on in Python, SQL, Machine Learning and Power BI.</li>' +
				'<li>Builds complete products: deployed full-stack ML apps such as the SmartCity Analytics Platform and the Sales Forecasting System.</li>' +
				'<li>Works with modern Generative AI and Agentic AI tools: LangChain, LangGraph, RAG and LLM APIs.</li>' +
				'<li>Can explain insights to non-technical stakeholders through reports and dashboards.</li>' +
				'</ul>' +
				'To discuss an opportunity, email ' + MAIL + ' or message him on ' + ext(LINKS.linkedin, 'LinkedIn') + '.'
		},
		{
			id: 'roles',
			kw: ['role', 'roles', 'domain', 'domains', 'position', 'positions', 'designation', 'interested in', 'career goal', 'goal', 'goals', 'aim', 'target'],
			a: 'Aasim\'s profile is <b>Full Stack Data Science with Generative AI and Agentic AI</b>. Roles he targets: Data Scientist, Data Analyst, Business Analyst, Machine Learning Engineer, AI Engineer, Generative AI Developer and Agentic AI Developer.'
		},
		{
			id: 'hobbies',
			kw: ['hobby', 'hobbies', 'interest', 'interests', 'free time', 'fun', 'games', 'gaming', 'game', 'passion', 'outside work', 'shauk'],
			a: 'Outside work, Aasim enjoys simulation games (Microsoft Flight Simulator X, Euro Truck Simulator 2, Tower 3D Pro), reading articles, traveling, and binge-watching series. His interests: coding, reading and traveling.'
		},
		{
			id: 'site',
			kw: [['3d scene', 6], ['3d animation', 6], ['3d', 3], ['low poly', 6], ['lowpoly', 6], ['animation', 3], ['island', 4], ['islands', 4], ['crystal', 4],
				['this website', 4], ['this site', 4], ['portfolio website', 4], ['website features', 5], ['site features', 5], ['who made this site', 5], ['how was this site', 5], ['themes', 3], ['color theme', 4], ['sections', 3], ['menu', 3], ['what is on', 4], ['quick navigation', 5], ['footer', 3], ['animated background', 6], ['backgrounds', 3], ['data rain', 6], ['retro grid', 6], ['hex grid', 6], ['cursor trail', 6], ['dark mode', 4]],
			a: 'The 3D scene in the <a href="#about-section">About section</a> is a <b>low-poly illustration of Aasim\'s field</b>: Data &rarr; Insights &rarr; Intelligence.' +
				'<ul>' +
				'<li><b>SQL island</b> (left): a stacked database, where the data comes from.</li>' +
				'<li><b>Main island</b>: a live 3D bar chart with a trend line (insights), and above it a faceted <b>AI crystal</b> orbited by ML, AI and Data.</li>' +
				'<li><b>Neural Net island</b> (right): a small neural network (intelligence).</li>' +
				'</ul>' +
				'Dots of data flow between the islands. On phones only the main island is shown. It follows the site\'s color theme and tilts toward your mouse.' +
				'<br><br>The sections, in menu order: <a href="#home-section">Home</a>, <a href="#about-section">About</a>, <a href="#resume-section">Resume</a>, ' +
				'<a href="#skills-section">Skills</a>, <a href="#project-section">Projects</a>, <a href="#certifications-section">Certifications</a>, <a href="#achievements-section">Achievements</a> and <a href="#contact-section">Contact</a>. ' +
				'Open the menu with the &#9776; button at the top right; the same links are in Quick Navigation at the bottom of the page.' +
				'<ul>' +
				'<li><b>Projects:</b> filter buttons (All, Machine Learning, Data Analysis, Web Apps, Python), project cards with View Details (case studies for SmartCity and Sales Forecasting), an "Ask AI about this project" button that opens this chat about that project, plus live GitHub stats.</li>' +
				'<li><b>Certifications:</b> six certificates from Microsoft, Oracle, Google Cloud, Stanford and Edunet Foundation, each with its certificate picture and a verification link.</li>' +
				'<li><b>Contact:</b> a <a href="#get-in-touch">contact form</a>, email and resume download.</li>' +
				'<li><b>Achievements:</b> five awards, including two 1st Prizes at the Project Expo and a 2nd Prize at the SIDDHAHASTHA 2K26 national symposium.</li>' +
				'<li><b>5 color themes</b> (Classic, Ocean, Forest, Purple, Sunset) and <b>animated backgrounds</b> (Particles, Data Rain, Retro Grid, Hex Grid, or Off), from the moon button at the top or the 🎨 button at the bottom left.</li>' +
				'<li>A glowing cursor trail on computers, a reading-progress bar at the top, a back-to-top button, and this AI assistant, which greets by time of day and suggests new questions after each answer.</li>' +
				'</ul>'
		},
		{
			id: 'languages',
			kw: ['language', 'languages', 'speak', 'speaks', 'english', 'hindi', 'bhasha'],
			a: 'Aasim speaks <b>English</b> and <b>Hindi</b>. His main programming languages are Python and SQL.'
		},
		{
			id: 'certs',
			kw: [['certification', 3], ['certifications', 3], ['certificate', 3], ['certificates', 3], ['certified', 3], ['credential', 3], ['credentials', 3], ['courses', 2], ['microsoft', 3], ['fabric', 4], ['stanford', 4], ['edunet', 4], ['probability', 3], ['oracle', 4], ['oci', 3], ['generative ai certification', 4], ['skills boost', 4], ['gen ai academy', 5], ['vertex', 3], ['gemini', 3]],
			a: 'Aasim\'s featured certifications:' +
				'<ul>' +
				'<li><b>Microsoft Certified: Fabric Data Engineer Associate</b> (Microsoft, Dec 2026, valid until Dec 2027): Fabric, Spark, PySpark, data pipelines. ' + ext('https://learn.microsoft.com/api/credentials/share/en-us/MohdAasimAnsari-8716/D8FA00E0F2AB84A?sharingId=1CADFE56DB72D739', 'Verify') + '</li>' +
				'<li><b>Microsoft Certified: Fabric Analytics Engineer Associate</b> (Microsoft, Jul 2026, valid until Jul 2027): Fabric, Power BI, SQL, data modeling. ' + ext('https://learn.microsoft.com/api/credentials/share/en-us/MohdAasimAnsari-8716/3215306F85F82CD1?sharingId=1CADFE56DB72D739', 'Verify') + '</li>' +
				'<li><b>Probability for AI</b> (Stanford University: Code in Place, Nov 2026): probability, statistics, ML. ' + ext('https://pai.stanford.edu/pai1/certificate/lvjraa', 'Verify') + '</li>' +
				'<li><b>Advanced Course on Emerging Technologies</b> (Edunet Foundation, Apr 2026): AI, deep learning, edge computing, SAP. ' + ext('https://drive.google.com/file/d/1xqOYVXSt8ssJNMNUPtT3zHW3g07d9hbZ/view?usp=drivesdk', 'View') + '</li>' +
				'<li><b>Oracle Cloud Infrastructure 2025 Certified Generative AI Professional</b> (Oracle Certified Professional, Oracle University, Aug 28, 2025): generative AI on OCI. ' + ext('https://drive.google.com/file/d/1YOzOwVJc27ZiEMNnAap9as6Br7jn8lEu/view?usp=drivesdk', 'View') + '</li>' +
				'<li><b>Gen AI Academy</b> (Google Cloud Skills Boost, Jul 2, 2025): Vertex AI, Gemini APIs, Imagen, Streamlit and multimodal RAG. ' + ext('https://drive.google.com/file/d/1dP81tWJuRFeiRDfT3YF-TenNqw6BlYft/view?usp=drivesdk', 'View') + '</li>' +
				'</ul>' +
				'He has 20 certifications in total. See them on the page: <a href="#certifications-section">Certifications</a>.'
		},
		{
			id: 'achievements',
			kw: [['achievement', 4], ['achievements', 4], ['award', 4], ['awards', 4], ['prize', 4], ['prizes', 4], ['won', 3], ['win', 2], ['winner', 4], ['runner up', 5], ['runner-up', 5], ['competition', 3], ['hackathon', 3], ['expo', 4], ['project expo', 6], ['symposium', 4], ['siddhahastha', 6], ['udbhav', 6], ['summit', 4], ['ai summit', 6], ['startup', 3], ['paper presentation', 5], ['poster', 3]],
			a: 'Aasim\'s achievements:' +
				'<ul>' +
				'<li>&#127942; <b>1st Prize, Project Expo</b> (2026), Siddhartha Institute of Engineering and Technology.</li>' +
				'<li>&#127942; <b>1st Prize, Project Expo</b> (2025), Siddhartha Institute of Engineering and Technology.</li>' +
				'<li>&#127941; <b>2nd Prize, Live Project</b> (2026), SIDDHAHASTHA 2K26, National Level Technical Symposium.</li>' +
				'<li>&#128640; <b>Runner-Up (2nd Position), Startup Ideas Competition</b> (2026), UDBHAV 2.0, Visvesvaraya College of Engineering and Technology.</li>' +
				'<li>&#127908; <b>Participant, AI Summit 2026</b>, Guru Nanak Institutions Technical Campus, Hyderabad: poster and paper presentation and startup expo.</li>' +
				'</ul>' +
				'See them on the page: <a href="#achievements-section">Achievements</a>.'
		},
		{
			id: 'stats',
			kw: ['how many projects','how many certifications', 'numbers'],
			a: function () {
				return 'Aasim\'s numbers so far:' +
					'<ul>' +
					'<li>25+ projects completed</li>' +
					'<li>20 certifications</li>' +
					'<li>30 achievements</li>' +
					'<li>2,260+ GitHub contributions</li>' +
					'<li>On GitHub: ' + ghStats() + '</li>' +
					'</ul>';
			}
		},
		{
			id: 'motivation',
			kw: ['why computer science', 'why data science', 'motivation', 'motivated', 'inspire', 'inspired', 'inspiration', 'believe', 'philosophy', 'motto'],
			a: 'Aasim chose Computer Science because he loves programming: with the right knowledge, he can make a computer do almost anything. He has a keen interest in Machine Learning and Data Science, and firmly believes that passion and determination lead to success.'
		}
	];

	var FALLBACK =
		'Sorry, I don\'t have that information in Aasim\'s profile. 🙂 I can tell you about his <b>skills</b>, <b>projects</b>, <b>experience</b>, <b>education</b>, <b>resume</b> or <b>contact details</b>.' +
		'<br><br>For anything else, email him at ' + MAIL + '.';

	// "Hire Me" card for recruiters: why Aasim fits, then one-tap contact buttons.
	var HIRE_SUBJECT = encodeURIComponent('Job opportunity for Mohd Aasim Ansari');
	var HIRE_HTML =
		'<b>💼 Hire Aasim</b><br>Data Scientist with hands-on Python, SQL, Machine Learning, Power BI and Generative AI. ' +
		'He builds and deploys complete AI products, and is open to Data Scientist, Data Analyst, ML Engineer, AI Engineer and Generative AI roles.' +
		'<div class="aac-btns">' +
		'<a href="#get-in-touch">💬 Send a message</a>' +
		'<a href="mailto:' + LINKS.email + '?subject=' + HIRE_SUBJECT + '">✉️ Email Aasim</a>' +
		'<a href="' + LINKS.linkedin + '" target="_blank" rel="noopener">in LinkedIn</a>' +
		'<a href="' + LINKS.resume + '" target="_blank" rel="noopener">📄 Resume</a>' +
		'</div>';

	/* ---------------------------------------------------------------
	 * Project recommendations: visitor interest -> best projects
	 * ------------------------------------------------------------- */
	var P = {
		smartcity: '<b>SmartCity Analytics Platform</b>: AI-powered full-stack analytics of traffic, pollution, transport and energy data. ' + ext('https://smart-city-analytics-platform.onrender.com/login', 'Live') + ' · ' + ext('https://github.com/aasimansari1/smart-city-analytics-platform', 'Code'),
		sales: '<b>Sales Forecasting System</b>: five ML models, anomaly detection, inventory management and RFM segmentation. ' + ext('https://salescast-ai.onrender.com/dashboard', 'Live') + ' · ' + ext('https://github.com/aasimansari1/Sales-Forecasting-System', 'Code'),
		salary: '<b>AI-Powered Job Salary Estimator</b>: instant ML salary predictions in a Streamlit app. ' + ext('https://ai-powered-job-salary-estimator-5xngxaqnvtahas44bsxbys.streamlit.app/', 'Live') + ' · ' + ext('https://github.com/aasimansari1/AI-Powered-Job-Salary-Estimator', 'Code'),
		veltrix: '<b>Veltrix Resume</b>: resume builder in Next.js 14, TypeScript and Tailwind CSS with 40 ATS-friendly templates. ' + ext('https://resume.technobites.tech/', 'Live'),
		password: '<b>Password Strength Checker</b>: a compact Python project. ' + ext('https://github.com/aasimansari1/Python-Project/blob/71014378bdfe414de7b8dba5925c83d3fe61a7db/Password.py', 'Code')
	};
	var INTERESTS = [
		{ label: 'Machine Learning', keys: ['machine learning', 'ml', 'forecast', 'forecasting', 'prediction', 'predictive', 'model', 'models', 'data science'], picks: ['sales', 'salary'] },
		{ label: 'Data Analytics & Dashboards', keys: ['analytics', 'analysis', 'dashboard', 'dashboards', 'visualization', 'analyst', 'power bi', 'business', 'bi'], picks: ['smartcity', 'sales'] },
		{ label: 'AI Apps', keys: ['ai', 'genai', 'generative', 'llm', 'llms', 'agent', 'agents', 'agentic'], picks: ['smartcity', 'sales'] },
		{ label: 'Web Development', keys: ['web', 'website', 'frontend', 'front end', 'react', 'reactjs', 'nextjs', 'typescript', 'ui', 'full stack', 'fullstack'], picks: ['veltrix', 'smartcity'] },
		{ label: 'Python Basics', keys: ['python', 'beginner', 'simple', 'security', 'password', 'streamlit'], picks: ['password', 'salary'] }
	];

	function interestPicker() {
		return 'Happy to suggest one! ✨ What are you most interested in?<div class="aac-follow">' +
			INTERESTS.map(function (it) {
				return '<button type="button" class="aac-chip" data-ask="Recommend a project for someone interested in ' + it.label + '">' + it.label.replace('&', '&amp;') + '</button>';
			}).join('') + '</div>';
	}

	function recommend(norm, tokens) {
		if (!/ (recommend|recommendation|suggest|suggestion|which project|best project|top project|should i (see|check|look)) /.test(norm)) return '';
		for (var i = 0; i < INTERESTS.length; i++) {
			var it = INTERESTS[i];
			if (it.keys.some(function (k) { return has(norm, tokens, k); })) {
				return 'For <b>' + it.label.replace('&', '&amp;') + '</b>, I recommend:<ul>' +
					it.picks.map(function (p) { return '<li>' + P[p] + '</li>'; }).join('') + '</ul>';
			}
		}
		return interestPicker();
	}

	/* ---------------------------------------------------------------
	 * 3. ANSWER ENGINE
	 * ------------------------------------------------------------- */
	function normalize(text) {
		return ' ' + String(text).toLowerCase()
			.replace(/[’']/g, '')
			.replace(/next\.js/g, 'nextjs')
			.replace(/react\.js/g, 'reactjs')
			.replace(/[^a-z0-9+#]+/g, ' ')
			.trim() + ' ';
	}

	// Does the normalized query contain this keyword?
	function has(norm, tokens, key) {
		if (key.indexOf(' ') !== -1) return norm.indexOf(' ' + key + ' ') !== -1;
		for (var i = 0; i < tokens.length; i++) {
			if (tokens[i] === key) return true;
			// Prefix match for longer words: "project" matches "projects".
			if (key.length >= 5 && tokens[i].indexOf(key) === 0 && tokens[i].length - key.length <= 3) return true;
		}
		return false;
	}

	function findSkills(norm, tokens) {
		var found = [];
		SKILLS.forEach(function (s) {
			if (s.keys.some(function (k) { return has(norm, tokens, k); })) found.push(s);
		});
		TOOLS.forEach(function (t) {
			if (t[1].some(function (k) { return has(norm, tokens, k); })) found.push({ name: t[0] });
		});
		return found;
	}

	function skillAnswer(found) {
		var parts = found.slice(0, 4).map(function (s) {
			return s.keys // entries from SKILLS (core skills); tools have only a name
				? '<b>' + s.name + '</b>: yes, it is one of Aasim\'s core skills.'
				: '<b>' + s.name + '</b>: yes, it is part of Aasim\'s toolkit.';
		});
		return parts.join('<br>') + '<br><br>Ask me about his <b>projects</b> to see these skills in action.';
	}

	function bestTopic(norm, tokens) {
		var best = null, bestScore = 0;
		TOPICS.forEach(function (t) {
			var score = 0;
			t.kw.forEach(function (k) {
				var key = typeof k === 'string' ? k : k[0];
				var weight = typeof k === 'string' ? (key.indexOf(' ') !== -1 ? 3 : 2) : k[1];
				if (has(norm, tokens, key)) score += weight;
			});
			if (score > bestScore) { bestScore = score; best = t; }
		});
		return { topic: best, score: bestScore };
	}

	function reply(question) {
		var norm = normalize(question);
		var tokens = norm.trim().split(' ').filter(Boolean);
		if (!tokens.length) return 'Please type a question about Aasim.';
		var rec = recommend(norm, tokens);
		if (rec) return rec;

		var match = bestTopic(norm, tokens);
		var id = match.topic ? match.topic.id : '';

		// A specific project or a strong topic match wins.
		var specific = id.indexOf('p-') === 0 || id === 'technohacks' || id === 'projects' || id === 'hire' || id === 'resume';
		if (!(specific && match.score >= 2)) {
			var found = findSkills(norm, tokens);
			if (found.length && id !== 'social') return skillAnswer(found);
			for (var i = 0; i < CONTEXT_SKILLS.length; i++) {
				var keys = CONTEXT_SKILLS[i][0];
				if (keys.some(function (k) { return has(norm, tokens, k); })) return CONTEXT_SKILLS[i][1];
			}
		}

		if (match.topic && match.score >= 1) {
			return typeof match.topic.a === 'function' ? match.topic.a() : match.topic.a;
		}
		return FALLBACK;
	}

	/* ---------------------------------------------------------------
	 * Safe Markdown for AI replies: **bold**, "- " lists, [text](url),
	 * bare links and emails. Everything else is escaped.
	 * ------------------------------------------------------------- */
	function esc(s) {
		return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
	}

	function inlineMd(s) {
		var links = [];
		function keep(html) { links.push(html); return '\u0000' + (links.length - 1) + '\u0000'; }
		s = s.replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/g, function (_, t, u) {
			return keep('<a href="' + u + '" target="_blank" rel="noopener">' + t + '</a>');
		});
		s = s.replace(/https?:\/\/[^\s<]*[^\s<.,;:!?)]/g, function (u) {
			return keep('<a href="' + u + '" target="_blank" rel="noopener">' + u + '</a>');
		});
		s = s.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, function (m) {
			return keep('<a href="mailto:' + m + '">' + m + '</a>');
		});
		s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
		return s.replace(/\u0000(\d+)\u0000/g, function (_, i) { return links[+i]; });
	}

	function renderMarkdown(text) {
		var html = '', inList = false, gap = 0;
		esc(text).split(/\r?\n/).forEach(function (line) {
			var item = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
			if (item) {
				if (!inList) { html += '<ul>'; inList = true; }
				html += '<li>' + inlineMd(item[1]) + '</li>';
				gap = 0;
				return;
			}
			if (inList) { html += '</ul>'; inList = false; gap = 0; }
			if (!line.trim()) { gap++; return; }
			if (html && !/<\/ul>$/.test(html)) html += gap ? '<br><br>' : '<br>';
			html += inlineMd(line);
			gap = 0;
		});
		if (inList) html += '</ul>';
		return html;
	}

	function htmlToText(html) {
		var div = document.createElement('div');
		div.innerHTML = html.replace(/<br\s*\/?>/g, '\n').replace(/<li>/g, '\n- ');
		return div.textContent.trim();
	}

	// Allow testing the engine outside the browser.
	if (typeof module !== 'undefined' && module.exports) module.exports = { reply: reply };
	if (typeof document === 'undefined') return;


	/* ---------------------------------------------------------------
	 * 4. USER INTERFACE
	 * ------------------------------------------------------------- */
	var CSS = [
		'.aac-root,.aac-root *{box-sizing:border-box;font-family:Poppins,Arial,sans-serif}',
		'.aac-launch{position:fixed;right:22px;bottom:22px;z-index:99998;width:64px;height:64px;border-radius:50%;border:0;cursor:pointer;background:radial-gradient(circle at 30% 24%,rgba(255,255,255,.65),rgba(255,255,255,0) 46%),radial-gradient(circle at 70% 85%,rgba(0,0,0,.28),rgba(0,0,0,0) 55%),var(--st-accent,#ffbd39);color:#111;box-shadow:0 12px 26px rgba(0,0,0,.55),0 3px 6px rgba(0,0,0,.35),inset 0 -5px 10px rgba(0,0,0,.22),inset 0 3px 5px rgba(255,255,255,.45);display:flex;align-items:center;justify-content:center;transition:transform .2s,box-shadow .2s}',
		'.aac-launch:hover{transform:scale(1.08) translateY(-2px);box-shadow:0 16px 32px rgba(0,0,0,.6),0 0 22px var(--st-accent,#ffbd39),inset 0 -5px 10px rgba(0,0,0,.22),inset 0 3px 5px rgba(255,255,255,.45)}',
		'.aac-root button:focus-visible,.aac-root select:focus-visible{outline:2px solid #fff;outline-offset:2px}',
		'.aac-launch svg{width:44px;height:44px;filter:drop-shadow(0 3px 3px rgba(0,0,0,.35));animation:aac-bob 3s ease-in-out infinite}',
		'@keyframes aac-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}',
		'.aac-avatar .aac-bot3d{width:28px;height:28px}',
		'.aac-hint{position:fixed;right:92px;bottom:34px;z-index:99998;background:#fff;color:#111;font-size:13px;font-weight:500;padding:8px 14px;border-radius:18px 18px 4px 18px;box-shadow:0 6px 18px rgba(0,0,0,.35);cursor:pointer;white-space:nowrap}',
		'.aac-panel{position:fixed;right:22px;bottom:94px;z-index:99999;width:380px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 120px);background:#141414;border:1px solid #2e2e2e;border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.6);display:none;flex-direction:column;overflow:hidden}',
		'.aac-panel.aac-open{display:flex;animation:aac-in .22s ease-out}',
		'@keyframes aac-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}',
		'.aac-head{display:flex;align-items:center;gap:8px;padding:12px 10px 12px 14px;background:var(--st-accent,#ffbd39);color:#111;flex:none}',
		'.aac-avatar{width:34px;height:34px;border-radius:50%;background:#111;color:var(--st-accent,#ffbd39);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;flex:none}',
		'.aac-titles{flex:1;min-width:0}',
		'.aac-title{font-size:14.5px;font-weight:600;line-height:1.2;margin:0;color:#111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
		'.aac-sub{font-size:11px;line-height:1.2;margin:2px 0 0;color:#3a2c05;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
		'.aac-hbtn{flex:none;width:30px;height:30px;background:transparent;border:0;color:#111;font-size:16px;line-height:1;cursor:pointer;border-radius:8px;display:flex;align-items:center;justify-content:center;padding:0}',
		'.aac-hbtn:hover{background:rgba(0,0,0,.12)}',
		'.aac-hbtn svg{width:17px;height:17px}',
		'.aac-close{font-size:24px}',
		'.aac-lang{flex:none;max-width:76px;height:28px;background:rgba(255,255,255,.35);border:1px solid rgba(0,0,0,.3);color:#111;font-size:11.5px;border-radius:8px;padding:0 4px;cursor:pointer}',
		'.aac-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:#444 transparent}',
		'.aac-msg{max-width:88%;padding:10px 13px;border-radius:14px;font-size:13.5px;line-height:1.55;word-wrap:break-word;overflow-wrap:anywhere}',
		'.aac-bot{align-self:flex-start;background:#242424;color:#e9e9e9;border-bottom-left-radius:4px}',
		'.aac-user{align-self:flex-end;background:var(--st-accent,#ffbd39);color:#111;border-bottom-right-radius:4px}',
		'.aac-bot a{color:var(--st-accent,#ffbd39);text-decoration:underline}',
		'.aac-bot b{color:#fff;font-weight:600}',
		'.aac-bot ul{margin:6px 0 6px;padding-left:18px;list-style:disc}',
		'.aac-bot li{margin:0 0 5px;color:#e9e9e9;font-size:13.5px}',
		'.aac-src{margin:9px 0 0;padding-top:8px;border-top:1px solid #3a3a3a;font-size:12px;line-height:1.5}',
		'.aac-src p{margin:0 0 3px;color:#9a9a9a;font-size:11px;text-transform:uppercase;letter-spacing:.04em}',
		'.aac-src a{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
		'.aac-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}',
		'.aac-bot .aac-btns a{background:var(--st-accent,#ffbd39);color:#111;text-decoration:none;font-size:12.5px;font-weight:500;padding:6px 11px;border-radius:14px}',
		'.aac-bot .aac-btns a:hover{background:#ffcd66}',
		'.aac-follow{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}',
		'.aac-follow .aac-chip{font-size:11.5px;padding:4px 10px}',
		'.aac-typing{display:flex;gap:4px;padding:14px 13px}',
		'.aac-typing span{width:7px;height:7px;border-radius:50%;background:#999;animation:aac-dot 1s infinite}',
		'.aac-typing span:nth-child(2){animation-delay:.15s}.aac-typing span:nth-child(3){animation-delay:.3s}',
		'@keyframes aac-dot{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-3px)}}',
		'.aac-chips{display:flex;gap:6px;padding:8px 12px;overflow-x:auto;border-top:1px solid #262626;scrollbar-width:none;flex:none}',
		'.aac-chips::-webkit-scrollbar{display:none}',
		'.aac-chip{flex:none;background:transparent;border:1px solid var(--st-accent,#ffbd39);color:var(--st-accent,#ffbd39);font-size:12px;padding:5px 11px;border-radius:14px;cursor:pointer;white-space:nowrap}',
		'.aac-chip:hover{background:var(--st-accent,#ffbd39);color:#111}',
		'.aac-chip.aac-hire{background:var(--st-accent,#ffbd39);color:#111;font-weight:600}',
		'.aac-form{display:flex;gap:6px;padding:10px 12px 12px;border-top:1px solid #262626;margin:0;flex:none}',
		'.aac-input{flex:1;min-width:0;background:#242424;border:1px solid #3a3a3a;color:#fff;border-radius:22px;padding:10px 14px;font-size:14px;outline:0;height:auto}',
		'.aac-input:focus{border-color:var(--st-accent,#ffbd39)}',
		'.aac-input::placeholder{color:#8a8a8a}',
		'.aac-send,.aac-mic{flex:none;width:42px;height:42px;border-radius:50%;border:0;background:var(--st-accent,#ffbd39);color:#111;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}',
		'.aac-mic{background:transparent;border:1px solid var(--st-accent,#ffbd39);color:var(--st-accent,#ffbd39)}',
		'.aac-mic.aac-listening{background:#e5484d;border-color:#e5484d;color:#fff;animation:aac-pulse 1.2s infinite}',
		'@keyframes aac-pulse{0%{box-shadow:0 0 0 0 rgba(229,72,77,.6)}70%{box-shadow:0 0 0 10px rgba(229,72,77,0)}100%{box-shadow:0 0 0 0 rgba(229,72,77,0)}}',
		'.aac-send svg,.aac-mic svg{width:18px;height:18px}',
		/* Light mode */
		'.aac-light .aac-panel{background:#fff;border-color:#e2e2e2;box-shadow:0 18px 50px rgba(0,0,0,.25)}',
		'.aac-light .aac-log{scrollbar-color:#ccc transparent}',
		'.aac-light .aac-bot{background:#f1f1f1;color:#222}',
		'.aac-light .aac-bot b{color:#111}',
		'.aac-light .aac-bot li{color:#222}',
		'.aac-light .aac-bot a{color:#8a5a00}',
		'.aac-light .aac-bot .aac-btns a{color:#111}',
		'.aac-light .aac-src{border-top-color:#ddd}',
		'.aac-light .aac-src p{color:#666}',
		'.aac-light .aac-chips,.aac-light .aac-form{border-top-color:#eee}',
		'.aac-light .aac-chip{color:#8a5a00;border-color:#e0a82e}',
		'.aac-light .aac-chip:hover,.aac-light .aac-chip.aac-hire{background:var(--st-accent,#ffbd39);color:#111}',
		'.aac-light .aac-input{background:#f5f5f5;border-color:#ddd;color:#111}',
		'.aac-light .aac-input::placeholder{color:#888}',
		'.aac-light .aac-mic{color:#8a5a00;border-color:#e0a82e}',
		'.aac-light .aac-mic.aac-listening{color:#fff}',
		'.aac-light .aac-typing span{background:#aaa}',
		'@media (max-width:480px){.aac-panel{left:10px;right:10px;width:auto;max-width:none;bottom:84px;height:calc(100vh - 100px);max-height:580px}.aac-launch{right:14px;bottom:14px}.aac-hint{right:82px;bottom:26px}.aac-avatar{display:none}}',
		'@media (prefers-reduced-motion:reduce){.aac-panel.aac-open,.aac-typing span,.aac-mic.aac-listening{animation:none}.aac-launch{transition:none}.aac-launch svg{animation:none}}'
	].join('');

	// Quick buttons under the chat. "act" runs a built-in action; "ask" sends a question.
	var CHIPS = [
		{ label: '💼 Hire Me', act: 'hire', cls: 'aac-hire' },
		{ label: 'About Aasim', ask: 'Tell me about Aasim' },
		{ label: 'Skills', ask: 'What are his skills?' },
		{ label: 'Projects', ask: 'Show me his projects' },
		{ label: '✨ Recommend a project', act: 'recommend' },
		{ label: 'Experience', ask: 'What is his work experience?' },
		{ label: 'Education', ask: 'What is his education?' },
		{ label: 'Resume', ask: 'Can I see his resume?' },
		{ label: 'Contact', ask: 'How can I contact him?' }
	];

	// Shown only when the AI backend is on: questions answered with live web search.
	var WEB_CHIPS = [
		{ label: 'Latest AI news', ask: 'What is the latest news in AI this week?' },
		{ label: 'Data science jobs', ask: 'What skills are most in demand for data scientist jobs right now?' }
	];

	// Follow-up suggestions after an answer, by the topic of the question. Topics the visitor
	// already asked about are skipped and replaced from FOLLOW_POOL, so the suggestions keep changing.
	var FOLLOW_UPS = {
		about: ['skills', 'projects', 'hire'],
		skills: ['projects', 'certs', 'recommend'],
		projects: ['p-smartcity', 'p-sales', 'recommend'],
		certs: ['achievements', 'skills', 'hire'],
		achievements: ['certs', 'projects', 'hire'],
		experience: ['education', 'resume', 'hire'],
		technohacks: ['experience', 'projects', 'hire'],
		education: ['experience', 'skills', 'resume'],
		hire: ['resume', 'projects', 'contact'],
		resume: ['experience', 'hire'],
		contact: ['resume', 'projects'],
		social: ['projects', 'contact'],
		roles: ['skills', 'hire'],
		stats: ['achievements', 'certs', 'projects'],
		hobbies: ['about', 'projects'],
		site: ['achievements', 'projects'],
		greeting: ['about', 'projects', 'hire']
	};
	var FOLLOW_POOL = ['projects', 'skills', 'achievements', 'certs', 'experience', 'education', 'resume', 'contact', 'hire'];
	// Projects in page order: after one project, the next two are suggested.
	var PROJECT_IDS = ['p-smartcity', 'p-sales', 'p-salary', 'p-veltrix', 'p-password'];
	var FOLLOW_CHIPS = {
		about: { label: 'About Aasim', ask: 'Tell me about Aasim' },
		skills: { label: 'His skills', ask: 'What are his skills?' },
		projects: { label: 'His projects', ask: 'Show me his projects' },
		experience: { label: 'Experience', ask: 'What is his work experience?' },
		education: { label: 'Education', ask: 'What is his education?' },
		resume: { label: 'Resume', ask: 'Can I see his resume?' },
		contact: { label: 'Contact', ask: 'How can I contact him?' },
		certs: { label: '🎓 Certifications', ask: 'What certifications does he have?' },
		achievements: { label: '🏆 Achievements', ask: 'What awards and achievements does he have?' },
		hire: { label: '💼 Hire Me', act: 'hire' },
		recommend: { label: '✨ Recommend a project', act: 'recommend' },
		'p-smartcity': { label: 'SmartCity case study', ask: 'Tell me about the SmartCity project' },
		'p-sales': { label: 'Sales Forecasting project', ask: 'Tell me about the Sales Forecasting project' },
		'p-salary': { label: 'Salary Estimator project', ask: 'Tell me about the Salary Estimator project' },
		'p-veltrix': { label: 'Veltrix project', ask: 'Tell me about the Veltrix project' },
		'p-password': { label: 'Password project', ask: 'Tell me about the Password project' }
	};

	// "Ask AI about this project" buttons on the project cards: card title -> question.
	var CARD_QUESTIONS = [
		[/smart ?city/i, FOLLOW_CHIPS['p-smartcity'].ask],
		[/sales/i, FOLLOW_CHIPS['p-sales'].ask],
		[/salary/i, FOLLOW_CHIPS['p-salary'].ask],
		[/veltrix/i, FOLLOW_CHIPS['p-veltrix'].ask],
		[/password/i, FOLLOW_CHIPS['p-password'].ask]
	];

	// Greeting by the visitor's local time of day (English only).
	function dayGreeting() {
		var hr = new Date().getHours();
		return hr >= 5 && hr < 12 ? 'Good morning!' : hr >= 12 && hr < 17 ? 'Good afternoon!' : 'Good evening!';
	}

	// Reply languages. "speech" is the voice-input language code.
	var LANGS = [
		{ code: 'auto', label: '🌐 Auto', name: '', speech: '' },
		{ code: 'en', label: 'English', name: 'English', speech: 'en-IN' },
		{ code: 'hi', label: 'हिन्दी', name: 'Hindi', speech: 'hi-IN' },
		{ code: 'te', label: 'తెలుగు', name: 'Telugu', speech: 'te-IN' },
		{ code: 'ur', label: 'اردو', name: 'Urdu', speech: 'ur-IN' }
	];

	var GREETINGS = {
		en: 'Hi! 👋 I\'m <b>Aasim\'s AI assistant</b>.',
		hi: 'नमस्ते! 👋 मैं <b>आसिम का AI असिस्टेंट</b> हूँ।',
		te: 'నమస్కారం! 👋 నేను <b>ఆసిమ్ యొక్క AI అసిస్టెంట్</b>.',
		ur: 'السلام علیکم! 👋 میں <b>عاصم کا AI اسسٹنٹ</b> ہوں۔'
	};

	var STORE_KEY = 'aac-chat-v1';
	var THEME_KEY = 'aac-theme';
	var LANG_KEY = 'aac-lang';

	function el(tag, cls, html) {
		var node = document.createElement(tag);
		if (cls) node.className = cls;
		if (html) node.innerHTML = html;
		return node;
	}

	function load(storage, key) {
		try { return window[storage].getItem(key); } catch (e) { return null; }
	}

	function save(storage, key, value) {
		try {
			if (value === null) window[storage].removeItem(key); else window[storage].setItem(key, value);
		} catch (e) { /* storage blocked: the chat still works, it just isn't remembered */ }
	}

	// 3D-style robot head for the chat button and the panel header.
	var ROBOT_3D =
		'<svg class="aac-bot3d" viewBox="0 0 64 64" aria-hidden="true">' +
		'<defs>' +
		'<linearGradient id="aac3d-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e3e6ee"/><stop offset="1" stop-color="#8f97a8"/></linearGradient>' +
		'<linearGradient id="aac3d-visor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3240"/><stop offset="1" stop-color="#07090d"/></linearGradient>' +
		'<radialGradient id="aac3d-glow" cx=".45" cy=".4" r=".65"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#8af7ff"/><stop offset="1" stop-color="#00a8ff"/></radialGradient>' +
		'</defs>' +
		'<ellipse cx="32" cy="57" rx="15" ry="2.6" fill="#000" opacity=".22"/>' +
		'<rect x="30.4" y="8" width="3.2" height="9" rx="1.6" fill="url(#aac3d-metal)"/>' +
		'<circle cx="32" cy="7.5" r="4" fill="url(#aac3d-glow)"/>' +
		'<rect x="6" y="27" width="7" height="14" rx="3.5" fill="url(#aac3d-metal)"/>' +
		'<rect x="51" y="27" width="7" height="14" rx="3.5" fill="url(#aac3d-metal)"/>' +
		'<rect x="11" y="16" width="42" height="37" rx="13" fill="url(#aac3d-metal)"/>' +
		'<rect x="16" y="18.5" width="32" height="5" rx="2.5" fill="#fff" opacity=".75"/>' +
		'<rect x="15.5" y="26" width="33" height="20" rx="10" fill="url(#aac3d-visor)"/>' +
		'<path d="M19.5 29.5q12.5-3.8 25 0" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/>' +
		'<ellipse cx="25" cy="35.5" rx="4" ry="4.6" fill="url(#aac3d-glow)"/>' +
		'<ellipse cx="39" cy="35.5" rx="4" ry="4.6" fill="url(#aac3d-glow)"/>' +
		'<path d="M27.5 41.5q4.5 2.6 9 0" fill="none" stroke="#8af7ff" stroke-width="2" stroke-linecap="round"/>' +
		'</svg>';

	var ICON_SUN ='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
	var ICON_MOON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 14.6A8.5 8.5 0 019.4 3.5a8.5 8.5 0 1011.1 11.1z"/></svg>';
	var ICON_CLEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>';
	var ICON_MIC = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 15a3 3 0 003-3V6a3 3 0 10-6 0v6a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 006 6.9V21h2v-2.1a7 7 0 006-6.9h-2z"/></svg>';

	function init() {
		var style = document.createElement('style');
		style.textContent = CSS;
		document.head.appendChild(style);

		var root = el('div', 'aac-root');

		var launch = el('button', 'aac-launch', ROBOT_3D);
		launch.type = 'button';
		launch.setAttribute('aria-label', 'Open chat with Aasim\'s AI assistant');
		launch.setAttribute('aria-expanded', 'false');

		var hint = el('div', 'aac-hint', 'Ask my AI assistant 👋');

		var panel = el('div', 'aac-panel');
		panel.setAttribute('role', 'dialog');
		panel.setAttribute('aria-label', 'Chat with Aasim\'s AI assistant');

		/* Header: title, language, theme, clear, close */
		var head = el('div', 'aac-head',
			'<div class="aac-avatar" aria-hidden="true">' + ROBOT_3D.replace(/aac3d-/g, 'aac3h-') + '</div>' +
			'<div class="aac-titles"><p class="aac-title">Aasim\'s AI Assistant</p><p class="aac-sub">' +
			(API_URL ? 'Ask about Aasim, or anything else' : 'Ask anything about my profile') + '</p></div>');

		var langSel = el('select', 'aac-lang');
		langSel.setAttribute('aria-label', 'Reply language');
		langSel.title = 'Reply language';
		LANGS.forEach(function (l) {
			var o = document.createElement('option');
			o.value = l.code;
			o.textContent = l.label;
			langSel.appendChild(o);
		});
		langSel.value = load('localStorage', LANG_KEY) || 'auto';
		if (!langSel.value) langSel.value = 'auto';

		var themeBtn = el('button', 'aac-hbtn');
		themeBtn.type = 'button';
		var clearBtn = el('button', 'aac-hbtn', ICON_CLEAR);
		clearBtn.type = 'button';
		clearBtn.title = 'Clear chat';
		clearBtn.setAttribute('aria-label', 'Clear chat');
		var close = el('button', 'aac-hbtn aac-close', '&times;');
		close.type = 'button';
		close.title = 'Close';
		close.setAttribute('aria-label', 'Close chat');
		head.appendChild(langSel);
		head.appendChild(themeBtn);
		head.appendChild(clearBtn);
		head.appendChild(close);

		var log = el('div', 'aac-log');
		log.setAttribute('aria-live', 'polite');

		var chips = el('div', 'aac-chips');
		chips.setAttribute('aria-label', 'Frequently asked questions');
		CHIPS.concat(API_URL ? WEB_CHIPS : []).forEach(function (c) {
			chips.appendChild(chipButton(c));
		});

		/* Input row: text, microphone, send */
		var form = el('form', 'aac-form');
		var input = el('input', 'aac-input');
		input.type = 'text';
		input.placeholder = API_URL ? 'Ask me anything...' : 'Type your question...';
		input.maxLength = 1000;
		input.autocomplete = 'off';
		input.setAttribute('aria-label', 'Your question');
		var Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
		var mic = null;
		if (Speech) {
			mic = el('button', 'aac-mic', ICON_MIC);
			mic.type = 'button';
			mic.title = 'Ask with your voice';
			mic.setAttribute('aria-label', 'Ask with your voice');
		}
		var send = el('button', 'aac-send',
			'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 20.5v-6.5l9-2-9-2V3.5l19 8.5-19 8.5z"/></svg>');
		send.type = 'submit';
		send.setAttribute('aria-label', 'Send');
		form.appendChild(input);
		if (mic) form.appendChild(mic);
		form.appendChild(send);

		panel.appendChild(head);
		panel.appendChild(log);
		panel.appendChild(chips);
		panel.appendChild(form);
		root.appendChild(hint);
		root.appendChild(launch);
		root.appendChild(panel);
		document.body.appendChild(root);

		var greeted = false;
		var busy = false;
		var asked = {}; // topics the visitor asked about in this chat, so follow-ups don't repeat them
		var history = []; // { role: 'user' | 'assistant', content: plain text }, sent to the AI
		var saved = []; // { cls, html }: the messages on screen, kept for this browser tab

		/* ---------- Dark / light mode ---------- */
		function applyTheme(theme) {
			var light = theme === 'light';
			root.classList.toggle('aac-light', light);
			themeBtn.innerHTML = light ? ICON_MOON : ICON_SUN;
			themeBtn.title = light ? 'Switch to dark mode' : 'Switch to light mode';
			themeBtn.setAttribute('aria-label', themeBtn.title);
		}
		applyTheme(load('localStorage', THEME_KEY) || 'dark');
		themeBtn.addEventListener('click', function () {
			var next = root.classList.contains('aac-light') ? 'dark' : 'light';
			save('localStorage', THEME_KEY, next);
			applyTheme(next);
		});

		/* ---------- Language ---------- */
		function currentLang() {
			for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === langSel.value) return LANGS[i];
			return LANGS[0];
		}
		langSel.addEventListener('change', function () {
			save('localStorage', LANG_KEY, langSel.value);
			var l = currentLang();
			if (l.name && greeted) {
				addMessage('aac-bot',
					(l.code !== 'en' && GREETINGS[l.code] ? GREETINGS[l.code] + ' ' : '') +
					(API_URL
						? 'I\'ll reply in <b>' + l.name + '</b>.'
						: 'Voice input will now use <b>' + l.name + '</b>. (My built-in answers are in English.)'), true);
			}
		});

		/* ---------- Answers ---------- */
		// Built-in keyword answer, used when the AI backend is off or unreachable.
		function localAnswer(text) {
			var html = reply(text);
			history.push({ role: 'assistant', content: htmlToText(html) });
			return html;
		}

		function getAnswer(text) {
			if (!API_URL || !window.fetch) return Promise.resolve(localAnswer(text));
			var ctrl = window.AbortController ? new AbortController() : null;
			var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, API_TIMEOUT_MS) : null;
			return fetch(API_URL, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ messages: history.slice(-12), language: currentLang().name }),
				signal: ctrl ? ctrl.signal : undefined
			}).then(function (res) {
				return res.json().catch(function () { return {}; }).then(function (data) {
					clearTimeout(timer);
					if (res.ok && data.reply) {
						history.push({ role: 'assistant', content: data.reply });
						return renderMarkdown(data.reply) + renderSources(data.sources);
					}
					if (res.status === 429 && data.error) {
						history.pop(); // drop the unanswered question
						return esc(data.error);
					}
					return localAnswer(text);
				});
			}, function () {
				clearTimeout(timer);
				return localAnswer(text);
			});
		}

		// Links to the web pages the AI used, under its answer.
		function renderSources(list) {
			if (!Array.isArray(list)) return '';
			var links = list.slice(0, 6).filter(function (s) {
				return s && typeof s.url === 'string' && /^https?:\/\//.test(s.url);
			}).map(function (s) {
				return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title || s.url) + '</a>';
			});
			return links.length ? '<div class="aac-src"><p>Sources</p>' + links.join('') + '</div>' : '';
		}

		// Suggested next questions, by the topic of the visitor's question.
		function followUps(question) {
			var norm = normalize(question);
			var tokens = norm.trim().split(' ').filter(Boolean);
			var match = bestTopic(norm, tokens);
			var id = match.topic && match.score >= 2 ? match.topic.id : '';
			if (!id) return '';
			asked[id] = true;
			var keys;
			var p = PROJECT_IDS.indexOf(id);
			if (p !== -1) {
				keys = [PROJECT_IDS[(p + 1) % PROJECT_IDS.length], PROJECT_IDS[(p + 2) % PROJECT_IDS.length], 'hire'];
			} else {
				keys = FOLLOW_UPS[id];
				if (!keys) return '';
				keys = keys.slice();
			}
			keys = keys.filter(function (k) { return !asked[k]; });
			for (var i = 0; i < FOLLOW_POOL.length && keys.length < 3; i++) {
				var k = FOLLOW_POOL[i];
				if (!asked[k] && k !== id && keys.indexOf(k) === -1) keys.push(k);
			}
			if (!keys.length) return '';
			return '<div class="aac-follow">' + keys.slice(0, 3).map(function (k) { return chipHtml(FOLLOW_CHIPS[k]); }).join('') + '</div>';
		}

		function chipHtml(c) {
			return '<button type="button" class="aac-chip"' +
				(c.act ? ' data-act="' + c.act + '"' : ' data-ask="' + esc(c.ask) + '"') + '>' + esc(c.label) + '</button>';
		}

		function chipButton(c) {
			var b = el('button', 'aac-chip' + (c.cls ? ' ' + c.cls : ''));
			b.type = 'button';
			b.textContent = c.label;
			b.addEventListener('click', function () { if (c.act) action(c.act, c.label); else ask(c.ask); });
			return b;
		}

		// Built-in actions answer instantly, with no AI call.
		function action(name, label) {
			if (busy) return;
			var html = name === 'hire' ? HIRE_HTML : interestPicker();
			var userText = name === 'hire' ? 'I want to hire Aasim' : 'Recommend a project for me';
			asked[name] = true;
			addMessage('aac-user', label.replace(/^\W+\s*/, '') || userText, false);
			history.push({ role: 'user', content: userText });
			history.push({ role: 'assistant', content: htmlToText(html) });
			addMessage('aac-bot', html, true);
		}

		// Buttons inside messages (follow-ups, interests).
		log.addEventListener('click', function (e) {
			// A link to a section of this page (e.g. the contact form): close the chat on small screens so the section is visible.
			var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
			if (link && window.innerWidth <= 480) { shut(); return; }
			var t = e.target.closest ? e.target.closest('[data-ask],[data-act]') : null;
			if (!t || !log.contains(t)) return;
			if (t.getAttribute('data-act')) action(t.getAttribute('data-act'), t.textContent);
			else ask(t.getAttribute('data-ask'));
		});

		/* ---------- Messages and chat history ---------- */
		function addMessage(cls, content, asHtml, restoring) {
			// Only the newest answer keeps its follow-up buttons.
			if (!restoring && cls === 'aac-bot') {
				var old = log.querySelectorAll('.aac-msg .aac-follow');
				for (var i = 0; i < old.length; i++) {
					if (!old[i].querySelector('[data-ask^="Recommend a project for someone"]')) old[i].parentNode.removeChild(old[i]);
				}
			}
			var msg = el('div', 'aac-msg ' + cls);
			if (asHtml) msg.innerHTML = content; else msg.textContent = content;
			log.appendChild(msg);
			// Show the start of a long answer, not its end.
			log.scrollTop = cls === 'aac-bot' ? msg.offsetTop - 12 : log.scrollHeight;
			if (!restoring && cls.indexOf('aac-typing') === -1) {
				saved.push({ cls: cls, html: asHtml ? content : esc(content) });
				persist();
			}
			return msg;
		}

		function persist() {
			save('sessionStorage', STORE_KEY, JSON.stringify({ saved: saved.slice(-60), history: history.slice(-24) }));
		}

		function restore() {
			var data = null;
			try { data = JSON.parse(load('sessionStorage', STORE_KEY) || 'null'); } catch (e) { data = null; }
			if (!data || !Array.isArray(data.saved) || !data.saved.length) return false;
			data.saved.forEach(function (m) {
				if (m && (m.cls === 'aac-bot' || m.cls === 'aac-user') && typeof m.html === 'string') {
					addMessage(m.cls, m.html, true, true);
					saved.push(m);
				}
			});
			history = Array.isArray(data.history) ? data.history.filter(function (h) {
				return h && (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string';
			}) : [];
			log.scrollTop = log.scrollHeight;
			return saved.length > 0;
		}

		function greet() {
			var l = currentLang();
			var hello = GREETINGS[l.code] || GREETINGS.en;
			if (hello === GREETINGS.en) hello = hello.replace('Hi!', dayGreeting());
			addMessage('aac-bot', hello + ' ' +
				(API_URL
					? 'Ask me anything about Aasim\'s skills, projects, experience or education, or any other question: I can search the web for the latest information.'
					: 'Ask me anything about his skills, projects, experience or education, or tap a topic below.') +
				(mic ? ' You can also tap 🎤 to ask with your voice.' : '') +
				'<div class="aac-follow">' + chipHtml(FOLLOW_CHIPS.hire) + chipHtml(FOLLOW_CHIPS.recommend) + chipHtml(FOLLOW_CHIPS.projects) + '</div>', true);
		}

		clearBtn.addEventListener('click', function () {
			if (busy) return;
			stopListening();
			log.innerHTML = '';
			history = [];
			saved = [];
			asked = {};
			save('sessionStorage', STORE_KEY, null);
			greet();
			input.focus();
		});

		function ask(text) {
			text = String(text).trim();
			if (!text || busy) return;
			busy = true;
			addMessage('aac-user', text, false);
			var typing = addMessage('aac-bot aac-typing', '<span></span><span></span><span></span>', true);
			log.scrollTop = log.scrollHeight;
			history.push({ role: 'user', content: text });
			var started = Date.now();
			// Web searches take longer: tell the visitor the assistant is still working.
			var slow = API_URL ? setTimeout(function () {
				typing.className = 'aac-msg aac-bot aac-typing';
				typing.innerHTML = '<span></span><span></span><span></span>&nbsp;<small>Searching and thinking...</small>';
			}, 4000) : null;
			getAnswer(text).then(function (html) {
				clearTimeout(slow);
				// Keep the typing dots visible briefly so instant answers don't flash.
				setTimeout(function () {
					log.removeChild(typing);
					addMessage('aac-bot', html + followUps(text), true);
					busy = false;
				}, Math.max(0, 450 - (Date.now() - started)));
			});
		}

		/* ---------- Voice input ---------- */
		var recognizer = null;
		// Cancel voice input without sending anything (closing, clearing, typing).
		function stopListening() {
			if (recognizer) {
				recognizer.onend = null;
				try { recognizer.abort(); } catch (e) { /* already stopped */ }
			}
			recognizer = null;
			if (mic) mic.classList.remove('aac-listening');
			input.placeholder = API_URL ? 'Ask me anything...' : 'Type your question...';
		}
		if (mic) {
			mic.addEventListener('click', function () {
				// Second tap: stop listening and send what was heard.
				if (recognizer) { try { recognizer.stop(); } catch (e) { stopListening(); } return; }
				if (busy) return;
				var r = new Speech();
				r.lang = currentLang().speech || navigator.language || 'en-IN';
				r.interimResults = true;
				r.maxAlternatives = 1;
				var finalText = '';
				r.onresult = function (e) {
					var text = '';
					for (var i = 0; i < e.results.length; i++) {
						text += e.results[i][0].transcript;
						if (e.results[i].isFinal) finalText = text;
					}
					input.value = text;
				};
				r.onerror = function (e) {
					if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
						addMessage('aac-bot', 'I can\'t use the microphone. Please allow microphone access for this site in your browser, or type your question.', true);
					} else if (e.error === 'no-speech') {
						addMessage('aac-bot', 'I didn\'t hear anything. Tap 🎤 and try again.', true);
					}
				};
				r.onend = function () {
					var said = (finalText || input.value).trim();
					stopListening();
					if (said) { input.value = ''; ask(said); }
				};
				recognizer = r;
				mic.classList.add('aac-listening');
				input.value = '';
				input.placeholder = 'Listening...';
				try { r.start(); } catch (e) { stopListening(); }
			});
		}
		/* ---------- Open / close ---------- */
		function open() {
			panel.classList.add('aac-open');
			launch.setAttribute('aria-expanded', 'true');
			hint.style.display = 'none';
			if (!greeted) {
				greeted = true;
				if (!restore()) greet();
			}
			input.focus();
		}

		function shut() {
			stopListening();
			panel.classList.remove('aac-open');
			launch.setAttribute('aria-expanded', 'false');
			launch.focus();
		}

		launch.addEventListener('click', function () {
			if (panel.classList.contains('aac-open')) shut(); else open();
		});
		hint.addEventListener('click', open);
		close.addEventListener('click', shut);
		form.addEventListener('submit', function (e) {
			e.preventDefault();
			stopListening();
			var text = input.value;
			input.value = '';
			ask(text);
		});
		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape' && panel.classList.contains('aac-open')) shut();
		});

		// A link ending in #chat opens the assistant directly.
		if (location.hash === '#chat') open();

		// For other scripts: open the chat, or open it and ask a question.
		window.AasimChat = {
			open: open,
			ask: function (q) { open(); ask(q); }
		};

		// "Ask AI about this project" on each project card (also inside View Details, which copies the buttons).
		[].forEach.call(document.querySelectorAll('.pj-card'), function (card) {
			var title = card.querySelector('h3'), row = card.querySelector('.pj-btns');
			if (!title || !row || row.querySelector('.pj-ask')) return;
			var q = '';
			CARD_QUESTIONS.forEach(function (c) { if (!q && c[0].test(title.textContent)) q = c[1]; });
			if (!q) q = 'Tell me about the ' + title.textContent.trim() + ' project';
			var b = document.createElement('button');
			b.type = 'button';
			b.className = 'pj-btn pj-ask';
			b.setAttribute('data-chat-ask', q);
			b.innerHTML = '<span aria-hidden="true">✨</span> Ask AI about this project';
			row.appendChild(b);
		});
		document.addEventListener('click', function (e) {
			var t = e.target.closest ? e.target.closest('[data-chat-ask]') : null;
			if (!t) return;
			var dlg = t.closest('.pj-dialog');
			var x = dlg && dlg.querySelector('.pj-close');
			if (x) x.click();
			window.AasimChat.ask(t.getAttribute('data-chat-ask'));
		});
	}

	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
	else init();
})();
