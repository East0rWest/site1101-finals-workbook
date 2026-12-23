// Study notes, condensed and reworded from the SITE 1101 lectures.
// Each lecture: name, gist, parts [heading, html], mix [[a, b, how to tell them apart]], traps [strings]
const NOTES = {
6: {
name: 'Networks', full: 'Telecommunications and computer networks', url: '06_networks',
gist: 'How a signal gets from sender to receiver, what weakens it, which box forwards it, and what happens when a cable breaks.',
parts: [
['Every system has the same shape', `<p><b>Sender → channel → receiver.</b> The sender turns a message into a signal, the channel (cable or radio) carries it, the receiver turns it back. Both ends need shared rules, called <b>protocols</b>, or the signal means nothing.</p>`],
['Five words for “how good is the link”', `<dl>
<dt>Attenuation</dt><dd>The signal gets weaker with distance. Bad in copper, tiny in fiber. Fixed with repeaters or amplifiers.</dd>
<dt>EMI</dt><dd>Outside electrical noise (motors, power lines) disturbs the signal. Copper suffers, fiber is immune because it carries light.</dd>
<dt>Bandwidth</dt><dd>The <b>maximum</b> data per second. How wide the road is, not how fast each car drives.</dd>
<dt>Throughput</dt><dd>The data per second you <b>actually</b> get. Always at or below bandwidth.</dd>
<dt>Latency</dt><dd>The delay before data arrives. A link can have huge bandwidth and still feel slow.</dd></dl>
<p class="calc"><b>Calculation:</b> files are in mega<b>bytes</b>, links in mega<b>bits</b>. Time = MB × 8 ÷ Mbps. A 50 MB file at 100 Mbps takes 400 ÷ 100 = 4 s.</p>`],
['Three cables', `<table class="stack"><thead><tr><th></th><th>Twisted pair</th><th>Coaxial</th><th>Fiber</th></tr></thead><tbody>
<tr><td>Signal</td><td>Electrical</td><td>Electrical</td><td>Light</td></tr>
<tr><td>Cost and fitting</td><td>Low, easy</td><td>Medium, easy</td><td>High, difficult</td></tr>
<tr><td>Weakening</td><td>High</td><td>Moderate</td><td>Very low</td></tr>
<tr><td>Interference</td><td>High</td><td>Low</td><td>None</td></tr>
<tr><td>Capacity</td><td>1–100 Mbps</td><td>Hundreds of Mbps to Gbps</td><td>Gbps to Tbps</td></tr>
<tr><td>Reach</td><td>About 100 m</td><td>100–500 m</td><td>Kilometers</td></tr></tbody></table>`],
['Direction and timing', `<dl>
<dt>Simplex</dt><dd>One way only. TV broadcast, public display screen.</dd>
<dt>Half-duplex</dt><dd>Both ways, one at a time. Walkie-talkie.</dd>
<dt>Full-duplex</dt><dd>Both ways at once. Phone or video call.</dd>
<dt>Synchronous</dt><dd>Both ends active now; the caller waits for the answer. Live video, real-time control.</dd>
<dt>Asynchronous</dt><dd>The message is queued and handled later; the sender does not wait. Email delivery, backups, model training. The main gain is technical: it absorbs spikes, survives failures and uses resources better.</dd></dl>`],
['Size of the network', `<p><b>PAN</b> a few meters around one person → <b>LAN</b> home, office, campus → <b>MAN</b> a city → <b>WAN</b> countries and continents. The Internet is the best-known WAN.</p>`],
['Boxes, addresses and units', `<table class="stack"><thead><tr><th>Device</th><th>What it does</th><th>Reads</th></tr></thead><tbody>
<tr><td>Hub</td><td>Copies everything to everyone</td><td>Nothing</td></tr>
<tr><td>Switch</td><td>Sends data only to the right device, inside one network</td><td>MAC address</td></tr>
<tr><td>Router</td><td>Joins different networks and picks a path</td><td>IP address</td></tr>
<tr><td>Modem</td><td>Converts digital data to the ISP line’s signal and back. Does not route</td><td>Nothing</td></tr></tbody></table>
<p><b>Frame</b> = unit inside the local network, carries MAC addresses. <b>Packet</b> = unit between networks, carries IP addresses. <b>Port</b> = a logical number that separates services on one device (web uses 80 and 443).</p>
<p><b>Packet switching</b> cuts data into packets that travel independently. Links are shared, a failed path is bypassed, and only lost packets are sent again.</p>`],
['Topologies: break one and see', `<div id="topo"></div>`]
],
mix: [
['Bandwidth','Throughput','The limit on paper vs. what you really get.'],
['Bandwidth','Latency','How much per second vs. how long until it arrives.'],
['Attenuation','EMI','Weakens by itself with distance vs. disturbed from outside.'],
['MAC address','IP address','Tied to the hardware, used locally vs. logical, changes with the network, used for routing.'],
['Physical topology','Logical topology','Where the cables run vs. how the data flows.']
],
traps: ['“Throughput can beat bandwidth on a quiet network.” Never.','“A modem picks the best route.” That is the router.','“Half-duplex means one-way.” It is two-way, taking turns.']
},
7: {
name: 'Internet & Web', full: 'Internet and World Wide Web', url: '07_internet_www',
gist: 'The Internet is the network; the Web is one service on top of it. Most questions ask which protocol, address or layer does which job.',
parts: [
['The Internet belongs to nobody', `<p>Many independent networks join voluntarily and follow the same protocols, so it is <b>decentralized</b>. Traffic climbs a ladder: local network → ISP → regional network → backbone, then back down.</p>`],
['TCP or UDP', `<table class="stack"><thead><tr><th></th><th>TCP</th><th>UDP</th></tr></thead><tbody>
<tr><td>Connection first</td><td>Yes</td><td>No</td></tr>
<tr><td>Lost packets</td><td>Sent again</td><td>Skipped</td></tr>
<tr><td>Order</td><td>Kept</td><td>Not guaranteed</td></tr>
<tr><td>Good for</td><td>Web pages, email, downloads</td><td>Calls, games, live streams</td></tr></tbody></table>
<p>TCP/IP is a whole <b>suite</b>. IP addresses and routes the packets; TCP or UDP sits above it and handles delivery.</p>`],
['IP addresses', `<dl><dt>IPv4</dt><dd>32 bits, four numbers from 0 to 255 separated by dots. 2³² ≈ 4.3 billion addresses, which ran short.</dd>
<dt>IPv6</dt><dd>128 bits, eight hexadecimal blocks separated by colons. Each block is 16 bits, 0000–FFFF.</dd></dl>`],
['DNS turns names into addresses', `<p>You type a name, your computer asks a DNS server, the server answers with an IP address (asking other DNS servers if needed), and the browser contacts that IP. DNS does <b>not</b> deliver the page.</p>
<p>Read a name from right to left: hidden root <code>.</code> → top-level domain <code>.az</code> → second level <code>edu.az</code> → subdomains <code>ada.edu.az</code>, <code>library.ada.edu.az</code>.</p>`],
['Three kinds of routing', `<dl><dt>Static</dt><dd>Routes typed in by an administrator. Predictable and light, but blind to failures.</dd>
<dt>Default</dt><dd>Everything unknown goes to one next router. Typical for a home router.</dd>
<dt>Dynamic</dt><dd>Routers tell each other what is up, down or busy and recalculate. Used on large networks and the backbone.</dd></dl>`],
['The seven OSI layers', `<ol class="osi">
<li><b>7 Application</b><span>Services for apps: HTTP, DNS, FTP, SMTP</span></li>
<li><b>6 Presentation</b><span>Encoding, compression, encryption (TLS)</span></li>
<li><b>5 Session</b><span>Opens, keeps and closes conversations</span></li>
<li><b>4 Transport</b><span>End-to-end delivery: TCP, UDP</span></li>
<li><b>3 Network</b><span>IP addresses, routing, packets</span></li>
<li><b>2 Data Link</b><span>MAC addresses, frames, error detection</span></li>
<li><b>1 Physical</b><span>Raw bits as voltage, light or radio</span></li></ol>
<p>Sending goes 7 → 1. Receiving goes 1 → 7. From the top: <i>All People Seem To Need Data Processing.</i></p>`],
['Intranet, extranet, Web', `<p><b>Intranet</b>: insiders only. <b>Extranet</b>: chosen outsiders (suppliers, partners) get limited access. The <b>Web</b>: pages linked by hyperlinks, served over HTTP, read in a browser.</p>
<p><b>HTTP</b> is request and response with a status code (200 OK, 404 Not Found). <b>HTTPS</b> adds TLS encryption, so others on the network cannot read or change the data.</p>
<p>In <code>https://shop.example.com/books/list?author=codd</code>: protocol <code>https</code>, domain <code>shop.example.com</code>, path <code>/books/list</code>, query <code>author=codd</code>.</p>`],
['HTML, XML, JSON', `<p><b>HTML</b> structures pages with fixed tags. <b>XML</b> stores and moves data with tags you invent. <b>JSON</b> holds key–value pairs, is lighter than XML, and is the usual choice for APIs.</p>`],
['Cloud and who runs what', `<dl><dt>IaaS</dt><dd>You rent machines, storage and networking. You still manage the operating system and apps.</dd>
<dt>PaaS</dt><dd>You bring only your code. Servers are hidden.</dd>
<dt>SaaS</dt><dd>You just log in and use it, like webmail.</dd>
<dt>Hybrid cloud</dt><dd>Private cloud for sensitive data, public cloud for the rest.</dd></dl>
<p><b>Centralized</b>: one control point. <b>Decentralized</b>: several independent control points. <b>Distributed</b>: many nodes sharing the work and looking like one system.</p>`]
],
mix: [
['Internet','World Wide Web','The network itself vs. a service of linked pages that runs on it.'],
['DNS','HTTP','Finds the address vs. fetches the page.'],
['Intranet','Extranet','Staff only vs. staff plus selected outsiders.'],
['Decentralized','Distributed','Who controls it vs. how the work is shared.'],
['IaaS','PaaS','You manage the OS vs. you only bring code.']
],
traps: ['“UDP resends lost packets, only slower.” It does not resend at all.','“An IPv4 number can be 300.” Eight bits stop at 255.','“404 means the server is down.” The server answered; the page is missing.','“HTTPS proves the site is honest.” It only protects the connection.']
},
8: {
name: 'Databases', full: 'Databases and DBMS', url: '08_databases',
gist: 'Why files fail, how tables link through keys, what a query returns, and what ACID and CAP promise.',
parts: [
['Why not text files', `<p>The same fact sits in many files and drifts apart, every program needs its own parsing code, searching means reading line by line, two writers can corrupt a file, and a crash can leave it half written.</p>
<p>A <b>database</b> is the organized data. A <b>DBMS</b> is the software that stores it, checks rules, handles many users and recovers from crashes. Apps see tables, not disk details, so the storage can change without rewriting the apps.</p>`],
['Index: faster reads, slower writes', `<p>An index keeps the values of one column in <b>sorted order with pointers</b> to the rows, usually as a B-tree. The search drops large parts of the data at each step instead of scanning every row.</p>
<p>The price: extra disk space, and every insert, update or delete must also update the index. So index the columns you search often, not all of them.</p>`],
['Data model and ER diagram', `<p><b>Entity</b> = noun (Doctor). <b>Attribute</b> = its property (name). <b>Relationship</b> = verb (treats). <b>Cardinality</b> = how many: 1:1 (country–capital), 1:N (mother–children), M:N (actors–films).</p>
<p class="calc"><b>Note:</b> the lecture labels “one employee works in one department” 1:1 and “one department has many employees” 1:N. Most textbooks call that whole relationship 1:N, so read the question’s wording closely.</p>`],
['Relational model', `<p>Rows are items, columns are properties. A <b>primary key</b> identifies each row uniquely. A <b>foreign key</b> stores another table’s primary key and links the two; it may repeat. The older <b>hierarchical</b> model was a tree with one fixed access path, so regrouping data was hard.</p>`],
['SQL and relational algebra', `<p>SQL says <b>what</b> you want; the DBMS decides <b>how</b> to get it. MySQL, PostgreSQL, Oracle, SQL Server and SQLite each speak their own dialect.</p>
<table class="stack"><thead><tr><th>Operation</th><th>Does</th><th>In SQL</th></tr></thead><tbody>
<tr><td>Selection σ</td><td>Keeps some rows</td><td><code>WHERE</code></td></tr>
<tr><td>Projection π</td><td>Keeps some columns</td><td>the list after <code>SELECT</code></td></tr>
<tr><td>Join ⋈</td><td>Matches rows of two tables</td><td><code>JOIN … USING</code></td></tr></tbody></table>
<pre>SELECT name FROM books WHERE price &lt; 20
INSERT INTO books (id, name, price) VALUES (7, 'Dune', 15)
DELETE FROM books WHERE id = 7</pre>`],
['Normalization', `<p>Codd’s rules for tables: <b>store each fact once</b>. That prevents contradictions when you insert, update or delete, and keeps queries stable as the system grows.</p>`],
['SQL or NoSQL', `<p><b>SQL</b>: fixed tables, strict rules, correctness. Banks, registration, reservations. <b>NoSQL</b>: documents, key–value, graphs or wide columns; flexible and scales out. Chats, feeds, logs. Many systems use both.</p>`],
['Transactions and ACID', `<p>A transaction is a group of steps. All succeed → <b>commit</b>, permanent. One fails → <b>rollback</b>, as if nothing happened.</p>
<dl><dt>Atomicity</dt><dd>All or nothing.</dd><dt>Consistency</dt><dd>Rules stay true before and after.</dd><dt>Isolation</dt><dd>Parallel transactions do not disturb each other.</dd><dt>Durability</dt><dd>Once confirmed, it survives a crash.</dd></dl>`],
['CAP theorem', `<p>A distributed store cannot guarantee all three at once: <b>Consistency</b> (everyone sees the same data), <b>Availability</b> (always answers), <b>Partition tolerance</b> (works even when servers cannot reach each other). When the network splits, it must choose between C and A.</p>`]
],
mix: [
['Selection','SELECT','Selection picks rows (WHERE). The SELECT list picks columns, which is projection.'],
['Primary key','Foreign key','Unique in its own table vs. points to another table and may repeat.'],
['C in ACID','C in CAP','Rules stay valid vs. every server shows the same data.'],
['Atomicity','Durability','Nothing half done vs. nothing lost afterwards.'],
['Commit','Rollback','Keep all changes vs. undo all changes.']
],
traps: ['“An index speeds up everything.” Reads on that column only; writes get slower.','“WHERE gpa > 3.0 includes 3.0.” It does not; >= would.','“A foreign key must be unique.” It may repeat.','“Good hardware gives you all of CAP.” No.']
},
9: {
name: 'AI & ML', full: 'Artificial intelligence, machine learning, deep learning', url: '09_AI',
gist: 'The lecture with the most arithmetic. Know the nesting AI ⊃ ML ⊃ DL, then practice error measures, neurons, matrices and minimax by hand.',
parts: [
['Three circles inside each other', `<p><b>AI</b> is about what a system does: reason, plan, decide. It does not have to learn. <b>Machine learning</b> is the part that finds patterns in data. <b>Deep learning</b> is the part of ML that uses many-layer neural networks and learns features straight from raw input.</p>
<p>AI <b>without</b> learning: expert systems with rules, constraint solvers, minimax game search.</p>`],
['Linear regression', `<p>Fit a straight line <code>ŷ = wx + b</code>. <b>w</b> is the weight (slope), <b>b</b> the bias (intercept). Training finds w and b so predictions land close to the true labels. These learned values are the <b>parameters</b>; x is only the input.</p>`],
['Measuring error', `<p>Error = actual − predicted. For errors 4, 0, −4, −2:</p>
<table class="stack"><thead><tr><th>Measure</th><th>How</th><th>Result</th><th>Why use it</th></tr></thead><tbody>
<tr><td>Mean error</td><td>(4 + 0 − 4 − 2) ÷ 4</td><td>−0.5</td><td>Misleading: signs cancel</td></tr>
<tr><td>MAE</td><td>(4 + 0 + 4 + 2) ÷ 4</td><td>2.5</td><td>Simple, treats errors in proportion</td></tr>
<tr><td>MSE</td><td>(16 + 0 + 16 + 4) ÷ 4</td><td>9</td><td>Punishes big errors, but units are squared</td></tr>
<tr><td>RMSE</td><td>√9</td><td>3</td><td>Back in the original units</td></tr></tbody></table>`],
['One neuron, then many', `<p>A neuron computes <code>z = w₁x₁ + w₂x₂ + … + b</code>, then passes z through an <b>activation function</b>, which adds non-linearity. The sigmoid squeezes any z to between 0 and 1: large positive z → near 1, large negative z → near 0, z = 0 → 0.5.</p>
<p>In a multilayer perceptron, outputs of one layer are inputs of the next. A classifier has one output neuron per class, and the highest probability wins.</p>`],
['Matrix multiplication', `<p>Each layer multiplies its weight matrix by the input vector. For every row: multiply pair by pair, then add.</p>
<p class="calc"><b>Example:</b> rows (2, 1) and (0, 3) times (4, 5) gives 2·4 + 1·5 = <b>13</b> and 0·4 + 3·5 = <b>15</b>.</p>
<p>These small multiplications are independent, so a <b>GPU</b> can run thousands in parallel.</p>`],
['Large language models', `<p>LLMs learn statistical patterns from huge amounts of text. Text becomes tokens, tokens become vectors (embeddings), and the <b>Transformer’s attention</b> scores how strongly every token relates to every other one, all in parallel. The answer is then generated token by token. Fluent does not mean guaranteed correct.</p>`],
['Three classic AI methods', `<dl><dt>Backtracking (CSP)</dt><dd>Give a variable a value, check the rules at once, go on if fine, undo if not. Dead branches are dropped early. Sudoku, timetables, map coloring.</dd>
<dt>Minimax</dt><dd>Two players taking turns. Score the endings, work backward: your turn takes the <b>max</b>, the opponent’s turn takes the <b>min</b>.</dd>
<dt>Reinforcement learning</dt><dd>An <b>agent</b> acts in an <b>environment</b>, gets a <b>reward</b> or penalty, and builds a <b>policy</b>. It balances exploring new actions with exploiting known good ones.</dd></dl>`]
],
mix: [
['AI','Deep learning','The whole field vs. one technique inside ML.'],
['MSE','RMSE','Squared units vs. original units.'],
['Exploration','Exploitation','Trying something new vs. repeating what works.'],
['Weight','Bias','Multiplies the input vs. is added at the end.'],
['Attention','Step-by-step reading','All tokens related in parallel vs. strictly left to right.']
],
traps: ['“AI must learn from data.” Rule-based systems are AI too.','“Mean error 0 means a perfect model.” Signs cancel.','“In minimax the opponent helps you.” They pick your lowest score.','“The reward tells the agent the right answer.” It only says how good the action was.']
},
10: {
name: 'SDLC', full: 'Systems development life cycle', url: '10_SDLC',
gist: 'Many names to keep apart: who does what, which document ends which phase, which approach fits which project, which test catches which bug.',
parts: [
['Four phases and their documents', `<table class="stack"><thead><tr><th>Phase</th><th>Question</th><th>Main work</th><th>Document</th></tr></thead><tbody>
<tr><td>Planning</td><td>Why build it? Should we?</td><td>Feasibility, schedule, budget, risks</td><td>System <b>request</b> starts it; project plan</td></tr>
<tr><td>Analysis</td><td>Who, what, where, when?</td><td>Study the old system, gather requirements, outline the concept</td><td>System <b>proposal</b></td></tr>
<tr><td>Design</td><td>How will it work?</td><td>Build, outsource or buy; architecture, interface, database, program design</td><td>System <b>specification</b></td></tr>
<tr><td>Implementation</td><td>Build and deliver</td><td>Code, test, install, train users, support plan</td><td>Working system</td></tr></tbody></table>
<p>Implementation is usually the longest and most expensive phase. Buying a package does not remove it: you still install, configure, test and train. Memory hook: <b>request → proposal → specification</b>.</p>`],
['Three feasibility questions', `<p><b>Technical</b>: can we build it? <b>Economic</b>: should we build it, do benefits beat costs? <b>Organizational</b>: will people accept and use it?</p>`],
['Who does what', `<dl><dt>Project sponsor</dt><dd>Senior business person who starts it, finds the money and protects it.</dd>
<dt>Steering committee</dt><dd>Approves, changes or stops the project. Governance, not daily work.</dd>
<dt>Project manager</dt><dd>Schedule, budget, tasks, risks.</dd>
<dt>Systems analyst</dt><dd>Bridge between business and technology; turns needs into system requirements.</dd>
<dt>Business analyst</dt><dd>Business value and better processes.</dd>
<dt>Requirements analyst</dt><dd>Collects, writes down and checks detailed requirements.</dd>
<dt>Infrastructure analyst</dt><dd>Servers, networks, databases, integration.</dd>
<dt>Change management analyst</dt><dd>People: training, communication, less resistance.</dd></dl>
<p>These are <b>roles, not job titles</b>. One person can hold several.</p>`],
['Which approach fits', `<table class="stack"><thead><tr><th>Approach</th><th>Idea</th><th>Best when</th><th>Weak spot</th></tr></thead><tbody>
<tr><td>Waterfall</td><td>One phase finishes before the next starts</td><td>Stable requirements, strict approvals, high cost</td><td>Late changes are expensive</td></tr>
<tr><td>System prototyping</td><td>A rough version grows into the final system</td><td>Users need to see it to explain it</td><td>Thin early analysis can leave design flaws</td></tr>
<tr><td>Throwaway prototyping</td><td>Prototype answers questions, then is discarded</td><td>Risky or unclear requirements</td><td>Takes longer</td></tr>
<tr><td>MVP</td><td>Smallest product that gives real value</td><td>Testing if the market wants it</td><td>Features postponed</td></tr>
<tr><td>Agile</td><td>Small working parts, constant feedback</td><td>Requirements keep changing</td><td>Needs active users and experienced people</td></tr></tbody></table>
<p><b>Scrum</b> is agile in sprints of two to four weeks. <b>XP</b> is agile with pair programming, unit tests at the center, short iterations and continuous integration. <b>JAD</b> is not a life cycle: it is facilitated workshops for requirements, usually in analysis.</p>`],
['UML', `<p><b>Class diagram</b>: static structure, meaning classes, attributes and relationships. <b>Sequence diagram</b>: messages between objects in time order. Both are used mainly in analysis and design.</p>`],
['Five tests', `<dl><dt>Unit</dt><dd>One function or class alone. By developers.</dd><dt>Integration</dt><dd>Modules working together.</dd><dt>System</dt><dd>The whole product, including speed and security. By testers or QA.</dd><dt>User acceptance (UAT)</dt><dd>Real users check it does their job.</dd><dt>Regression</dt><dd>Old tests run again after a change, to catch things that broke.</dd></dl>`]
],
mix: [
['System proposal','System specification','Ends analysis (what) vs. ends design (how).'],
['Sponsor','Project manager','Starts, funds and protects vs. runs the work.'],
['Systems analyst','Business analyst','Needs into system requirements vs. business value and processes.'],
['System prototype','Throwaway prototype','Becomes the product vs. gets discarded.'],
['Prototype','MVP','Are we building it right? vs. Is it worth building?'],
['System testing','UAT','Testers against the specification vs. users against their real work.']
],
traps: ['“Agile means no planning or documents.” It values working software more, not only.','“The steering committee manages daily tasks.” No.','“Design phase = writing code.” Code is implementation.']
},
11: {
name: 'Ethics & Security', full: 'Ethics, security and logical reasoning', url: '11_ethics',
gist: 'Scenario questions: name the ethical view, the type of reasoning, or the attack, and say what would have prevented it.',
parts: [
['Challenger, 1986', `<p>O-ring seals sealed badly in the cold. Engineers advised a delay. Managers, pressed by the schedule, asked them to prove it <b>would fail</b> instead of asking whether it was safe. The causes were technical, organizational <b>and</b> ethical.</p>
<p><b>Normalization of deviance</b>: a warning sign repeats, nothing bad happens, and people start calling it normal. <b>Single point of failure</b>: one part whose failure brings down everything.</p>`],
['Trolley problem', `<dl><dt>Consequentialism</dt><dd>Judge by the result. Fewer deaths is better, so pull the lever.</dd>
<dt>Deontology</dt><dd>Judge by duties and rights. Actively killing is wrong even for a good result.</dd>
<dt>Double effect</dt><dd>Harm you foresee but do not intend differs from harm you use as a means.</dd>
<dt>Agent responsibility</dt><dd>Is doing harm worse than letting it happen?</dd></dl>
<p>There is no agreed right answer. Self-driving cars and automated decisions raise the same conflicts.</p>`],
['Deduction and induction', `<table class="stack"><thead><tr><th></th><th>Deduction</th><th>Induction</th></tr></thead><tbody>
<tr><td>Direction</td><td>General rule → specific case</td><td>Observations → general claim</td></tr>
<tr><td>Strength</td><td>Certain, if premises are true and the form is valid</td><td>Probable only</td></tr>
<tr><td>Used in</td><td>Mathematics, formal verification</td><td>Science, machine learning, threat forecasts</td></tr></tbody></table>
<p><b>Valid:</b> All A are B. C is A. So C is B. <b>Invalid:</b> All A are B. C is B. So C is A.</p>
<p>Two surprises: <b>mathematical induction is deductive</b>, and Sherlock Holmes mostly reasons <b>inductively</b>.</p>`],
['Who said what', `<dl><dt>Aristotle</dt><dd>Syllogisms; founder of formal logic.</dd>
<dt>Hume</dt><dd>Induction assumes the future resembles the past, and defending it by past success is circular.</dd>
<dt>Popper</dt><dd>No amount of evidence proves a theory; one counterexample (a black swan) refutes it. Science must be falsifiable.</dd>
<dt>Frege, Russell, Whitehead</dt><dd>Tried to rebuild reasoning and mathematics in symbolic logic.</dd></dl>
<p>Deductive certainty holds only inside the chosen <b>axioms</b>. Change the axioms, as in spherical geometry, and the truths change. Logic also cannot fix unclear words: people still define “harm” or “secure”.</p>`],
['Asimov and AI alignment', `<p>Three Laws (1942), in priority order: <b>1</b> do not harm humans, or let harm happen by inaction; <b>2</b> obey humans unless that breaks 1; <b>3</b> protect yourself unless that breaks 1 or 2.</p>
<p>His stories show neat rules failing. That is the <b>alignment problem</b>: a system can reach its stated goal perfectly and still do what nobody wanted, like a feed that spreads outrage to raise engagement.</p>
<p>The <b>ACM Code of Ethics</b> asks for honesty, accountability, privacy and avoiding harm, even against deadlines. It guides human judgment; it is not a formula.</p>`],
['Attacks', `<table class="stack"><thead><tr><th>Attack</th><th>What gives it away</th></tr></thead><tbody>
<tr><td>Phishing, spear-phishing</td><td>Fake message to get your login; spear = aimed at a chosen target</td></tr>
<tr><td>Trojan</td><td>Looks like a normal program</td></tr>
<tr><td>Worm</td><td>Spreads by itself across networks</td></tr>
<tr><td>Ransomware</td><td>Encrypts files, demands payment</td></tr>
<tr><td>Spyware</td><td>Silently collects information</td></tr>
<tr><td>Wiper</td><td>Erases data for sabotage</td></tr>
<tr><td>Man-in-the-middle</td><td>Reads or alters traffic between two sides</td></tr>
<tr><td>Denial of service</td><td>Floods a server so real users cannot get in</td></tr>
<tr><td>Credential stuffing</td><td>Leaked passwords tried on other sites</td></tr>
<tr><td>Brute force</td><td>Tries every possible password</td></tr>
<tr><td>Clickjacking</td><td>Hides a harmful action behind an innocent click</td></tr>
<tr><td>Typosquatting</td><td>Waits for a mistyped web address</td></tr></tbody></table>`],
['Digital hygiene', `<p>Unique strong passwords, a password manager with a strong master password (it is a single point of failure), multi-factor authentication, regular separate backups, prompt updates, care with links and public Wi-Fi.</p>`]
],
mix: [
['Consequentialism','Deontology','Results vs. duties and rights.'],
['Induction','Mathematical induction','Probable generalization vs. a deductive proof method.'],
['Credential stuffing','Brute force','Reuses real leaked passwords vs. guesses all combinations.'],
['Trojan','Worm','Tricks you into running it vs. spreads by itself.'],
['Ransomware','Wiper','Locks data for money vs. destroys it.']
],
traps: ['“All secure systems need a login, this one has a login, so it is secure.” Invalid form.','“Challenger was only a technical fault.” Organization and ethics failed too.','“Enough white swans prove the rule.” Never.']
},
1: {
name: 'Introduction', full: 'Introduction to information systems', url: '01_intro',
gist: 'Data, information, knowledge, and the parts of a system with feedback.',
parts: [
['Data → information → knowledge', `<p><b>Data</b>: raw values with no context (24). <b>Information</b>: data with context (the room was 24°C at 9:00). <b>Knowledge</b>: using information to decide (turn the heater off).</p>`],
['A system', `<p>Related parts working toward a goal: <b>input → process → output</b>. In a control system, <b>feedback</b> from the output adjusts what happens next. In a thermostat, the target temperature is an input and the <b>measured</b> temperature is the feedback.</p>
<p>A <b>computer-based information system</b> has six parts: hardware, software, databases, telecommunications, people, procedures. <b>Cybernetics</b> (Norbert Wiener) studies control and feedback.</p>`]
],
mix: [['Target value','Feedback','What you want vs. what was measured.'],['Data','Information','No context vs. context.']],
traps: ['Forgetting people and procedures as parts of the system.']
},
2: {
name: 'Binary & Logic', full: 'Binary representation, arithmetic and logic', url: '02_binary_logic',
gist: 'Seven of your 25 midterm questions came from here. Drill the conversions.',
parts: [
['Bits', `<p>N bits give 2ᴺ patterns. 8 bits = 1 byte. For K different codes, take the smallest N with 2ᴺ ≥ K. One hex digit = 4 bits. Digital is discrete, so small noise does not change the value; analog is continuous.</p>`],
['Two’s complement', `<p>To write −x: invert the bits of x and add 1, or simply write 2ᴺ − x in binary. In 5 bits, −12 is 32 − 12 = 20 = <code>10100</code>. If the first bit is 1 the number is negative: read it as unsigned, then subtract 2ᴺ. Range in 4 bits: −8 to 7. There is only one zero, and one adder handles subtraction too.</p>`],
['Images and text', `<p>Image size in bits = width × height × bits per pixel. Doubling width <b>and</b> height gives four times the pixels, with the same bits per pixel.</p>`],
['Gates', `<p>AND: all inputs 1. OR: at least one. NOT: flips. XOR: inputs differ. <b>Moore’s law</b>: transistors per chip doubled about every two years; an observation, not a law of physics.</p>`]
],
mix: [['Sign bit','Two’s complement','Two zeros and awkward arithmetic vs. one zero and simple addition.']],
traps: ['Forgetting to divide by 8 when the answer is in bytes.']
},
3: {
name: 'Hardware', full: 'Hardware: CPU, GPU, memory, storage', url: '03_hardware',
gist: 'What each part does, and what gets faster, bigger or cheaper as you move through the memory hierarchy.',
parts: [
['CPU', `<p><b>Control unit</b> directs. <b>ALU</b> calculates <b>and compares</b>. <b>Registers</b> hold values inside the CPU: PC = address of the next instruction, IR = current instruction, ACC = intermediate results. Cycle: fetch → decode → execute → store. Time = cycles ÷ clock rate.</p>
<p><b>Von Neumann</b>: programs and data share the same memory (stored-program concept), so new software needs no rewiring. <b>GPU</b>: thousands of simple cores for the same operation on lots of data.</p>`],
['Memory', `<p><b>DRAM</b> needs refreshing, is cheap and is main memory. <b>SRAM</b> needs no refresh, is faster and dearer, and is used for cache. Both are volatile. L1 is the smallest and fastest cache; L3 is the largest and shared. <b>ROM/flash</b> holds firmware and keeps it without power.</p>
<p>Down the pyramid, cache → RAM → SSD → HDD → optical → tape: slower, larger, cheaper per bit.</p>`]
],
mix: [['RAM','Storage','Working space, lost at power-off vs. permanent. A bigger SSD does not fix a RAM shortage.'],['SRAM','DRAM','Faster, no refresh vs. cheaper, refreshed.']],
traps: ['“SRAM keeps data without power.” It is volatile.','“The control unit does comparisons.” The ALU does.']
},
4: {
name: 'Algorithms', full: 'Algorithms and algorithmic actions', url: '04_algorithms',
gist: 'Two of your four midterm misses were here: how algorithms and pseudocode can be described.',
parts: [
['What counts as an algorithm', `<p>Clear start, clear end, unambiguous steps. It can be written as <b>pseudocode, a flowchart or plain ordinary language</b>. Pseudocode belongs to no language and can contain conditions, loops <b>and</b> recursion.</p>
<p><b>Big O</b> is an upper bound on how time or memory grows with input size. It ignores hardware and constants.</p>`],
['Five actions', `<p><b>Selection</b> (if/else), <b>repetition</b> (loops), <b>modularization</b> (separate reusable parts), <b>recursion</b> (a function calls itself until a <b>base case</b> stops it), <b>name binding</b> (speed = 70).</p>`],
['Dijkstra', `<p>Shortest path in a weighted graph with non-negative weights. Take the unvisited node with the smallest distance, fix it, update its neighbors, repeat. Shortest means lowest total weight, not fewest edges.</p>`]
],
mix: [['Base case','First call','Where recursion stops vs. where it starts.']],
traps: ['Tracing a loop and stopping one step early.']
},
5: {
name: 'Software', full: 'Programming and software', url: '05_software',
gist: 'The other two midterm misses were here: application software and what an operating system manages.',
parts: [
['Translators', `<p><b>Compiler</b>: whole program first, reports syntax errors, usually creates an executable, usually runs faster. <b>Interpreter</b>: line by line, needed at every run, earlier lines may run before an error appears. <b>Assembler</b>: assembly → machine code. <b>Syntax</b> is grammar, <b>semantics</b> is meaning.</p>
<p>Generations: 1 machine code, 2 assembly, 3 high-level (Python, Java), 4 SQL, 5 logic (Prolog).</p>`],
['System or application', `<p><b>System software</b>: operating systems, device drivers, utilities such as antivirus or disk cleanup. <b>Application software</b>: anything for a user’s own task, such as a browser, photo editor or word processor.</p>`],
['Operating system', `<p>Manages <b>processor time, memory, files and devices</b>. The <b>kernel</b> is its core: it mediates between programs and hardware and has no windows or menus. Ubuntu and Android share the Linux kernel.</p>`]
],
mix: [['Kernel','Operating system','The core only vs. kernel plus libraries, services and interface.']],
traps: ['Leaving out files and folders when listing what an OS manages.']
}
};
