# Information Systems Workbook

An interactive workbook for the final exam of **SITE 1101 Principles of Information Systems** (Fall 2026).

### [Open the live page](https://east0rwest.github.io/site1101-finals-workbook/finals-prep/)

It runs in the browser on a computer or phone, with no account and nothing to install.

## What is inside

| Part | Content |
| --- | --- |
| **Lectures 1–11** | Short notes, 180 practice questions, 46 questions in the style of the mock final, 42 written questions and calculation drills |
| **Challenge** | 103 hard tasks with hints and solutions, 60 hard exam-style questions and hard drills |
| **Mock final** | 25 or 50 questions against the clock, normal or hard |
| **Extra** | Last-minute sheet, mixed practice, SQL playground and calculators |

- The mock final takes 80% of its questions from lectures 6–11 and 20% from lectures 1–5.
- Practice cards can ask for a yes or no on every option, or use tick boxes like the exam.
- Written questions show a checklist and a model answer after you write your own.
- Drills create new numbers every time and show the full working.
- SQL tasks run your query and test it on changed data too.
- Progress is saved only in your own browser.

## Topics

| Before the midterm | After the midterm |
| --- | --- |
| 1. Introduction | 6. Networks |
| 2. Binary and logic | 7. Internet and Web |
| 3. Hardware | 8. Databases |
| 4. Algorithms | 9. AI and machine learning |
| 5. Software | 10. Systems development life cycle |
| | 11. Ethics and security |

## Run it on your computer

```bash
git clone https://github.com/East0rWest/site1101-finals-workbook.git
cd site1101-finals-workbook
open index.html
```

`open` is the macOS command. On other systems, double-click `index.html`.

## Files

The site is plain HTML, CSS and JavaScript, with no framework and no build step.

| File | Purpose |
| --- | --- |
| `index.html`, `style.css` | Page and design |
| `app.js` | Navigation, checking answers, mock final and saved progress |
| `notes.js`, `sheet.js` | Lecture notes and last-minute sheet |
| `questions.js`, `hard.js`, `midterm.js` | Question banks |
| `final.js` | Mock final style and written questions |
| `challenge.js` | Challenge tasks |
| `drills.js`, `hard-drills.js` | Drill generators |
| `sql.js` | Small SQL engine for the tasks and the playground |

Saved progress depends on the order of the questions, so add new ones at the end of a list.

## Credits

- The notes are a short rewording of the [SITE 1101 lecture notes](https://ada-site.github.io/SITE-1101/notes/01_intro/).
- The design is modelled on the [Discrete Structures Workbook](https://github.com/eybi05/discrete-structures-workbook) by eybi05.
- Built with the help of Claude.

This is an unofficial study aid. The practice questions and tasks were written for this workbook and are not from the real final. If something here contradicts the lecture, trust the lecture.
