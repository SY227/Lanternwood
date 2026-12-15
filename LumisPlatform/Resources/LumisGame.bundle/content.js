/* Lanternwood. Six focused Grade 2 story chapters. */
(function(root) {
  'use strict';
  const content = {
  "version": "grade2-focus-6.1.0",
  "title": "Lumi vs Grumble: The Star Cup",
  "premise": "Grumble steals the whole Kingdom Games trophy. Lumi races five courses; the child lights five Race Stars. Together they enter the fortress and bring the games back.",
  "worlds": [
    {
      "id": "echo",
      "name": "Echo Woods",
      "subtitle": "The forest obstacle race",
      "biome": "forest",
      "color": "#72C692",
      "art": "echo",
      "lessonIntro": "Lumi runs. You help. Let’s reach the forest ribbon together.",
      "finishLine": "Your first Race Star shines. The first fortress lock opens!",
      "raceStar": true,
      "lessons": [
        {
          "prompt": "Nine gears need how many more for ten?",
          "spoken": "Nine gears need how many more for ten?",
          "model": "Nine spaces are full. One space is empty. Nine and one make ten.",
          "success": "Nine and one make ten. Lumi is ready beside you!",
          "options": [
            {
              "id": "a",
              "label": "1",
              "spoken": "1"
            },
            {
              "id": "b",
              "label": "3",
              "spoken": "3"
            }
          ],
          "answer": "a",
          "activity": {
            "mode": "balance",
            "instruction": "Choose the piece that fills the gap.",
            "context": "",
            "fixed": 9,
            "total": 10,
            "choices": [
              1,
              3
            ]
          },
          "grade": 2,
          "standard": [
            "2.OA.2"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "echo-focus-01",
          "title": "One more gear",
          "subject": "Math",
          "skill": "Find the missing part",
          "hint": "Start at 9. How many empty spaces lead to 10?",
          "hintVoice": "How many spaces are still empty?",
          "workedSteps": [
            "Nine spaces are full.",
            "One step from 9 reaches 10.",
            "The 1-piece closes the gap."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Fill the gap to ten",
            "voice": "Two empty spaces remain. Eight plus two makes ten.",
            "example": {
              "prompt": "Eight needs how many to reach ten?",
              "spoken": "Eight needs how many to reach ten?",
              "model": "Two empty spaces remain. Eight plus two makes ten.",
              "success": "The pieces complete the idea.",
              "options": [
                {
                  "id": "a",
                  "label": "1",
                  "spoken": "1"
                },
                {
                  "id": "b",
                  "label": "2",
                  "spoken": "2"
                },
                {
                  "id": "c",
                  "label": "3",
                  "spoken": "3"
                }
              ],
              "answer": "b",
              "activity": {
                "mode": "balance",
                "instruction": "Choose the piece that fills the gap.",
                "context": "",
                "fixed": 8,
                "total": 10,
                "choices": [
                  1,
                  2,
                  3
                ]
              },
              "grade": 2,
              "standard": [
                "2.OA.2"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "echo-focus-01-example"
            },
            "steps": [
              "Start at 8. Step to 9, then 10.",
              "Two steps. Fit the 2-piece."
            ],
            "takeaway": "8 + 2 = 10"
          }
        },
        {
          "prompt": "Make ten from seven.",
          "spoken": "Seven lights are lit. Finish a group of ten. Make ten from seven.",
          "model": "The whole is 10, and one part is 7. The missing part is 3, because 7 plus 3 equals 10.",
          "success": "7 and 3 make 10.",
          "options": [
            {
              "id": "a",
              "label": "5",
              "spoken": "5"
            },
            {
              "id": "b",
              "label": "3",
              "spoken": "3"
            },
            {
              "id": "c",
              "label": "1",
              "spoken": "1"
            }
          ],
          "answer": "b",
          "activity": {
            "mode": "balance",
            "instruction": "Fit the missing piece into the bridge.",
            "context": "Seven lights are lit. Finish a group of ten.",
            "total": 10,
            "fixed": 7,
            "choices": [
              5,
              3,
              1
            ]
          },
          "grade": 2,
          "standard": [
            "2.OA.2"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "echo-focus-02",
          "title": "Light the last spaces",
          "subject": "Math",
          "skill": "Find the missing part",
          "hint": "Start at 7. Count only the spaces from there to 10.",
          "hintVoice": "Count the empty spaces.",
          "workedSteps": [
            "Start at 7. Step to 8, 9, 10.",
            "Three steps fill three spaces.",
            "7 + 3 = 10."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Count the steps between",
            "voice": "Start at five. Count on six, seven, eight.",
            "example": {
              "prompt": "Five and three more make…",
              "spoken": "Five and three more make…",
              "model": "Start at five. Count on six, seven, eight.",
              "success": "The pieces complete the idea.",
              "options": [
                {
                  "id": "a",
                  "label": "1",
                  "spoken": "1"
                },
                {
                  "id": "b",
                  "label": "3",
                  "spoken": "3"
                },
                {
                  "id": "c",
                  "label": "4",
                  "spoken": "4"
                }
              ],
              "answer": "b",
              "activity": {
                "mode": "balance",
                "instruction": "Choose the piece that fills the gap.",
                "context": "",
                "fixed": 5,
                "total": 8,
                "choices": [
                  1,
                  3,
                  4
                ]
              },
              "grade": 2,
              "standard": [
                "2.OA.2"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "echo-focus-02-example"
            },
            "steps": [
              "Start on 5. Move to 6, 7, 8.",
              "Three steps fill the gap."
            ],
            "takeaway": "5 + 3 = 8"
          }
        },
        {
          "prompt": "Add the part after ten.",
          "spoken": "A full group of ten is ready. Reach fourteen. Add the part after ten.",
          "model": "The whole is 14, and one part is 10. The missing part is 4, because 10 plus 4 equals 14.",
          "success": "10 and 4 make 14.",
          "options": [
            {
              "id": "a",
              "label": "6",
              "spoken": "6"
            },
            {
              "id": "b",
              "label": "2",
              "spoken": "2"
            },
            {
              "id": "c",
              "label": "4",
              "spoken": "4"
            }
          ],
          "answer": "c",
          "activity": {
            "mode": "balance",
            "instruction": "Fit the missing piece into the bridge.",
            "context": "A full group of ten is ready. Reach fourteen.",
            "total": 14,
            "fixed": 10,
            "choices": [
              4,
              6,
              2
            ]
          },
          "grade": 2,
          "standard": [
            "2.OA.2"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "echo-focus-03",
          "title": "Build beyond ten",
          "subject": "Math",
          "skill": "Find the missing part",
          "hint": "The first 10 lights are ready. Count the empty spaces after 10.",
          "hintVoice": "Count the empty spaces.",
          "workedSteps": [
            "Start at 10. Step to 11, 12, 13, 14.",
            "Four steps fit the missing part.",
            "10 + 4 = 14."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Keep the full ten",
            "voice": "Count on five from ten: eleven, twelve, thirteen, fourteen, fifteen.",
            "example": {
              "prompt": "Ten plus five is…",
              "spoken": "Ten plus five is…",
              "model": "Count on five from ten: eleven, twelve, thirteen, fourteen, fifteen.",
              "success": "The pieces complete the idea.",
              "options": [
                {
                  "id": "a",
                  "label": "4",
                  "spoken": "4"
                },
                {
                  "id": "b",
                  "label": "5",
                  "spoken": "5"
                },
                {
                  "id": "c",
                  "label": "6",
                  "spoken": "6"
                }
              ],
              "answer": "b",
              "activity": {
                "mode": "balance",
                "instruction": "Choose the piece that fills the gap.",
                "context": "",
                "fixed": 10,
                "total": 15,
                "choices": [
                  4,
                  5,
                  6
                ]
              },
              "grade": 2,
              "standard": [
                "2.OA.2"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "echo-focus-03-example"
            },
            "steps": [
              "Keep the 10 lights. Count 11, 12, 13, 14, 15.",
              "Five more lights finish the bridge."
            ],
            "takeaway": "10 + 5 = 15"
          }
        },
        {
          "prompt": "Complete 8 + ? = 15.",
          "spoken": "Eight lights are fixed. The bridge needs fifteen lights in all. Complete 8 + ? = 15.",
          "model": "The whole is 15, and one part is 8. The missing part is 7, because 8 plus 7 equals 15.",
          "success": "8 and 7 make 15.",
          "options": [
            {
              "id": "a",
              "label": "7",
              "spoken": "7"
            },
            {
              "id": "b",
              "label": "9",
              "spoken": "9"
            },
            {
              "id": "c",
              "label": "5",
              "spoken": "5"
            }
          ],
          "answer": "a",
          "activity": {
            "mode": "balance",
            "instruction": "Fit the missing piece into the bridge.",
            "context": "Eight lights are fixed. The bridge needs fifteen lights in all.",
            "total": 15,
            "fixed": 8,
            "choices": [
              9,
              5,
              7
            ]
          },
          "grade": 2,
          "standard": [
            "2.OA.2"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "echo-focus-04",
          "title": "Cross ten",
          "subject": "Math",
          "skill": "Find the missing part",
          "hint": "Find the little gap from 8 to 10 first. Then look from 10 to 15.",
          "hintVoice": "Eight needs how many to reach ten?",
          "workedSteps": [
            "Go from 8 to 10. That takes 2.",
            "Go from 10 to 15. That takes 5 more.",
            "2 + 5 = 7. The 7-piece fits."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Stop at ten on the way",
            "voice": "Split four into two and two. Eight plus two makes ten; two more makes twelve.",
            "example": {
              "prompt": "Eight stars plus four is…",
              "spoken": "Eight stars plus four is…",
              "model": "Split four into two and two. Eight plus two makes ten; two more makes twelve.",
              "success": "The pieces complete the idea.",
              "options": [
                {
                  "id": "a",
                  "label": "3",
                  "spoken": "3"
                },
                {
                  "id": "b",
                  "label": "4",
                  "spoken": "4"
                },
                {
                  "id": "c",
                  "label": "5",
                  "spoken": "5"
                }
              ],
              "answer": "b",
              "activity": {
                "mode": "balance",
                "instruction": "Choose the piece that fills the gap.",
                "context": "",
                "fixed": 8,
                "total": 12,
                "choices": [
                  3,
                  4,
                  5
                ]
              },
              "grade": 2,
              "standard": [
                "2.OA.2"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "echo-focus-04-example"
            },
            "steps": [
              "From 8 to 10 takes 2.",
              "From 10 to 12 takes 2 more.",
              "Join the jumps. 2 + 2 = 4."
            ],
            "takeaway": "8 + 4 = 12"
          }
        }
      ],
      "subject": "Math",
      "focus": "Find the missing part"
    },
    {
      "id": "cloud",
      "name": "Cloudtop",
      "subtitle": "Race the rocket balloon",
      "biome": "clouds",
      "color": "#79C6E6",
      "art": "cloud",
      "lessonIntro": "Grumble brought a rocket balloon. Let’s take the cloud course!",
      "finishLine": "Two Race Stars shine. Two fortress locks are open!",
      "raceStar": true,
      "lessons": [
        {
          "prompt": "Add silent e to cap. Read the new word.",
          "spoken": "Add silent e to cap. Read the new word.",
          "model": "Adding silent e makes cap into cape. In cape, a says its name.",
          "success": "The word pieces fit.",
          "options": [
            {
              "id": "a",
              "label": "cap",
              "spoken": "cap"
            },
            {
              "id": "b",
              "label": "cape",
              "spoken": "cape"
            },
            {
              "id": "c",
              "label": "cake",
              "spoken": "cake"
            }
          ],
          "answer": "b",
          "activity": {
            "mode": "tiles",
            "layout": "word",
            "instruction": "Choose the word that the letters make.",
            "slots": [
              {
                "label": "New word"
              }
            ],
            "tiles": [
              {
                "id": "p0",
                "text": "cap"
              },
              {
                "id": "p1",
                "text": "cape"
              },
              {
                "id": "p2",
                "text": "cake"
              }
            ],
            "solution": [
              "p1"
            ],
            "template": [
              "cap + e →",
              null
            ]
          },
          "grade": 2,
          "standard": [
            "RF.2.3a"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "cloud-focus-01",
          "title": "Cap gets a new sound",
          "subject": "Reading",
          "skill": "Read words with silent e",
          "hint": "Keep all three letters in cap. Look for one extra e at the end.",
          "hintVoice": "Which letter was added at the end?",
          "workedSteps": [
            "Keep c, a and p in order.",
            "Add e on the end and say the long a.",
            "Read the new word, cape."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Hear the change",
            "voice": "Cub and tub have a short u. Cube and tube have a long u. Notice how the final e changes the vowel sound.",
            "example": {
              "prompt": "Sort the short-u and long-u words.",
              "spoken": "Sort the short-u and long-u words.",
              "model": "Cub and tub have a short u. Cube and tube have a long u. Notice how the final e changes the vowel sound.",
              "success": "Each item matches its group.",
              "options": [
                {
                  "id": "a",
                  "label": "One part does not match the goal",
                  "spoken": "One part does not match the goal"
                },
                {
                  "id": "b",
                  "label": "Both groups match their labels",
                  "spoken": "Both groups match their labels"
                },
                {
                  "id": "c",
                  "label": "The arrangement does not match the model",
                  "spoken": "The arrangement does not match the model"
                }
              ],
              "answer": "b",
              "activity": {
                "mode": "sort",
                "instruction": "Sort the short-u and long-u words.",
                "bins": [
                  {
                    "id": "b0",
                    "label": "Short u",
                    "example": "cup"
                  },
                  {
                    "id": "b1",
                    "label": "Long u",
                    "example": "cube"
                  }
                ],
                "items": [
                  {
                    "id": "i0",
                    "text": "cub",
                    "bin": "b0"
                  },
                  {
                    "id": "i2",
                    "text": "cube",
                    "bin": "b1"
                  },
                  {
                    "id": "i1",
                    "text": "tub",
                    "bin": "b0"
                  },
                  {
                    "id": "i3",
                    "text": "tube",
                    "bin": "b1"
                  }
                ]
              },
              "grade": 2,
              "standard": [
                "RF.2.3a"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "cloud-focus-01-example"
            },
            "steps": [
              "Say cub. Now say cube.",
              "The e is quiet. The u changes sound."
            ],
            "takeaway": "Try the same change with tub and tube."
          }
        },
        {
          "prompt": "Add silent e to kit. Read the new word.",
          "spoken": "Add silent e to kit. Read the new word.",
          "model": "Adding silent e makes kit into kite. In kite, i says its name.",
          "success": "The word pieces fit.",
          "options": [
            {
              "id": "a",
              "label": "kite",
              "spoken": "kite"
            },
            {
              "id": "b",
              "label": "kit",
              "spoken": "kit"
            },
            {
              "id": "c",
              "label": "kind",
              "spoken": "kind"
            }
          ],
          "answer": "a",
          "activity": {
            "mode": "tiles",
            "layout": "word",
            "instruction": "Choose the word that the letters make.",
            "slots": [
              {
                "label": "New word"
              }
            ],
            "tiles": [
              {
                "id": "p0",
                "text": "kite"
              },
              {
                "id": "p1",
                "text": "kit"
              },
              {
                "id": "p2",
                "text": "kind"
              }
            ],
            "solution": [
              "p0"
            ],
            "template": [
              "kit + e →",
              null
            ]
          },
          "grade": 2,
          "standard": [
            "RF.2.3a"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "cloud-focus-02",
          "title": "Kit gets a new sound",
          "subject": "Reading",
          "skill": "Read words with silent e",
          "hint": "The new word still begins with kit. Look at its last letter.",
          "hintVoice": "Which letter was added at the end?",
          "workedSteps": [
            "Keep k, i and t in order.",
            "Add the quiet e. Now i says its name.",
            "Read kite."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Listen to the middle",
            "voice": "Not and rod have a short o. Note and rose have a long o. Final silent e can change a vowel sound.",
            "example": {
              "prompt": "Sort the short-o and long-o words.",
              "spoken": "Sort the short-o and long-o words.",
              "model": "Not and rod have a short o. Note and rose have a long o. Final silent e can change a vowel sound.",
              "success": "Each item matches its group.",
              "options": [
                {
                  "id": "a",
                  "label": "Both groups match their labels",
                  "spoken": "Both groups match their labels"
                },
                {
                  "id": "b",
                  "label": "One part does not match the goal",
                  "spoken": "One part does not match the goal"
                },
                {
                  "id": "c",
                  "label": "The arrangement does not match the model",
                  "spoken": "The arrangement does not match the model"
                }
              ],
              "answer": "a",
              "activity": {
                "mode": "sort",
                "instruction": "Sort the short-o and long-o words.",
                "bins": [
                  {
                    "id": "b0",
                    "label": "Short o",
                    "example": "hot"
                  },
                  {
                    "id": "b1",
                    "label": "Long o",
                    "example": "home"
                  }
                ],
                "items": [
                  {
                    "id": "i0",
                    "text": "not",
                    "bin": "b0"
                  },
                  {
                    "id": "i2",
                    "text": "note",
                    "bin": "b1"
                  },
                  {
                    "id": "i1",
                    "text": "rod",
                    "bin": "b0"
                  },
                  {
                    "id": "i3",
                    "text": "rose",
                    "bin": "b1"
                  }
                ]
              },
              "grade": 2,
              "standard": [
                "RF.2.3a"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "cloud-focus-02-example"
            },
            "steps": [
              "Say not, then note.",
              "The final e is quiet. In note, o says its name."
            ],
            "takeaway": "Read the whole word to hear the vowel."
          }
        },
        {
          "prompt": "Sort these short-i and long-i words.",
          "spoken": "Sort these short-i and long-i words.",
          "model": "Pin and fin have a short i. Line and bike have a long i. Read each whole word before choosing its nest.",
          "success": "Each item matches its group.",
          "options": [
            {
              "id": "a",
              "label": "One part does not match the goal",
              "spoken": "One part does not match the goal"
            },
            {
              "id": "b",
              "label": "The arrangement does not match the model",
              "spoken": "The arrangement does not match the model"
            },
            {
              "id": "c",
              "label": "Both groups match their labels",
              "spoken": "Both groups match their labels"
            }
          ],
          "answer": "c",
          "activity": {
            "mode": "sort",
            "instruction": "Sort these short-i and long-i words.",
            "bins": [
              {
                "id": "b0",
                "label": "Short i",
                "example": "sit"
              },
              {
                "id": "b1",
                "label": "Long i",
                "example": "kite"
              }
            ],
            "items": [
              {
                "id": "i0",
                "text": "pin",
                "bin": "b0"
              },
              {
                "id": "i2",
                "text": "line",
                "bin": "b1"
              },
              {
                "id": "i1",
                "text": "fin",
                "bin": "b0"
              },
              {
                "id": "i3",
                "text": "bike",
                "bin": "b1"
              }
            ]
          },
          "grade": 2,
          "standard": [
            "RF.2.3a"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "cloud-focus-03",
          "title": "Listen for short or long i",
          "subject": "Reading",
          "skill": "Read words with silent e",
          "hint": "Say kite. Find the words with that long i sound. Put the others beside sit.",
          "hintVoice": "Kite ends with silent e. It changes the vowel sound.",
          "workedSteps": [
            "Say pin and fin. Hear the short i in sit.",
            "Say line and bike. Hear the long i in kite.",
            "Put each word beside its matching sound."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Match the vowel sound",
            "voice": "Adding silent e makes kit into kite. In kite, i says its name.",
            "example": {
              "prompt": "Add silent e to kit. Read the new word.",
              "spoken": "Add silent e to kit. Read the new word.",
              "model": "Adding silent e makes kit into kite. In kite, i says its name.",
              "success": "The word pieces fit.",
              "options": [
                {
                  "id": "a",
                  "label": "kite",
                  "spoken": "kite"
                },
                {
                  "id": "b",
                  "label": "kit",
                  "spoken": "kit"
                },
                {
                  "id": "c",
                  "label": "kind",
                  "spoken": "kind"
                }
              ],
              "answer": "a",
              "activity": {
                "mode": "tiles",
                "layout": "word",
                "instruction": "Choose the word that the letters make.",
                "slots": [
                  {
                    "label": "New word"
                  }
                ],
                "tiles": [
                  {
                    "id": "p0",
                    "text": "kite"
                  },
                  {
                    "id": "p1",
                    "text": "kit"
                  },
                  {
                    "id": "p2",
                    "text": "kind"
                  }
                ],
                "solution": [
                  "p0"
                ],
                "template": [
                  "kit + e →",
                  null
                ]
              },
              "grade": 2,
              "standard": [
                "RF.2.3a"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "cloud-focus-03-example"
            },
            "steps": [
              "Say kit, then kite. Listen to the i.",
              "Kit sounds like sit. In kite, i says its name."
            ],
            "takeaway": "Sort each word by its vowel sound."
          }
        },
        {
          "prompt": "Sort the short-a and long-a words.",
          "spoken": "Sort the short-a and long-a words.",
          "model": "Cap and hat have a short a. Tape and game have a long a. The vowel sound, not the first letter, decides the nest.",
          "success": "Each item matches its group.",
          "options": [
            {
              "id": "a",
              "label": "One part does not match the goal",
              "spoken": "One part does not match the goal"
            },
            {
              "id": "b",
              "label": "Both groups match their labels",
              "spoken": "Both groups match their labels"
            },
            {
              "id": "c",
              "label": "The arrangement does not match the model",
              "spoken": "The arrangement does not match the model"
            }
          ],
          "answer": "b",
          "activity": {
            "mode": "sort",
            "instruction": "Sort the short-a and long-a words.",
            "bins": [
              {
                "id": "b0",
                "label": "Short a",
                "example": "cat"
              },
              {
                "id": "b1",
                "label": "Long a",
                "example": "cake"
              }
            ],
            "items": [
              {
                "id": "i0",
                "text": "cap",
                "bin": "b0"
              },
              {
                "id": "i2",
                "text": "tape",
                "bin": "b1"
              },
              {
                "id": "i1",
                "text": "hat",
                "bin": "b0"
              },
              {
                "id": "i3",
                "text": "game",
                "bin": "b1"
              }
            ]
          },
          "grade": 2,
          "standard": [
            "RF.2.3a"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "cloud-focus-04",
          "title": "Listen for short or long a",
          "subject": "Reading",
          "skill": "Read words with silent e",
          "hint": "Look at the last letter. Read the whole word and listen for the a in cake.",
          "hintVoice": "Which word has the silent e?",
          "workedSteps": [
            "Say cap and hat. Hear the short a in cat.",
            "Say tape and game. Hear the long a in cake.",
            "Match each word to its sound."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Read the whole word",
            "voice": "Adding silent e makes cap into cape. In cape, a says its name.",
            "example": {
              "prompt": "Add silent e to cap. Read the new word.",
              "spoken": "Add silent e to cap. Read the new word.",
              "model": "Adding silent e makes cap into cape. In cape, a says its name.",
              "success": "The word pieces fit.",
              "options": [
                {
                  "id": "a",
                  "label": "cap",
                  "spoken": "cap"
                },
                {
                  "id": "b",
                  "label": "cape",
                  "spoken": "cape"
                },
                {
                  "id": "c",
                  "label": "cake",
                  "spoken": "cake"
                }
              ],
              "answer": "b",
              "activity": {
                "mode": "tiles",
                "layout": "word",
                "instruction": "Choose the word that the letters make.",
                "slots": [
                  {
                    "label": "New word"
                  }
                ],
                "tiles": [
                  {
                    "id": "p0",
                    "text": "cap"
                  },
                  {
                    "id": "p1",
                    "text": "cape"
                  },
                  {
                    "id": "p2",
                    "text": "cake"
                  }
                ],
                "solution": [
                  "p1"
                ],
                "template": [
                  "cap + e →",
                  null
                ]
              },
              "grade": 2,
              "standard": [
                "RF.2.3a"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "cloud-focus-04-example"
            },
            "steps": [
              "Say cap, then cape. Listen to the a.",
              "Cap sounds like cat. Cape sounds like cake."
            ],
            "takeaway": "The e stays quiet. Listen to the vowel in the middle."
          }
        }
      ],
      "subject": "Reading",
      "focus": "Read words with silent e"
    },
    {
      "id": "cave",
      "name": "Crystal Caves",
      "subtitle": "The crystal mine-cart race",
      "biome": "caves",
      "color": "#B6A0E6",
      "art": "cave",
      "lessonIntro": "All aboard! We can learn our way through the crystal course.",
      "finishLine": "Grumble’s shortcut stays dull. Your third Race Star shines!",
      "raceStar": true,
      "lessons": [
        {
          "prompt": "Build 246 with place-value pieces.",
          "spoken": "Build 246 with place-value pieces.",
          "model": "246 has 2 hundreds, 4 tens, and 6 ones. Put each digit in its matching place; a zero keeps an empty place.",
          "success": "You built 246 with the correct place values.",
          "options": [
            {
              "id": "a",
              "label": "256",
              "spoken": "256"
            },
            {
              "id": "b",
              "label": "246",
              "spoken": "246"
            },
            {
              "id": "c",
              "label": "245",
              "spoken": "245"
            }
          ],
          "answer": "b",
          "activity": {
            "mode": "place",
            "instruction": "Choose a digit for each place.",
            "target": 246,
            "places": [
              100,
              10,
              1
            ]
          },
          "grade": 2,
          "standard": [
            "2.NBT.1"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "cave-focus-01",
          "title": "Fill three number places",
          "subject": "Math",
          "skill": "Build numbers by place",
          "hint": "In 246, the middle digit counts groups of ten. Which digit goes in Tens?",
          "hintVoice": "One ten has the same value as ten ones. Breaking the ten into ones changes the pieces, but it does not add or remove any value.",
          "workedSteps": [
            "Read 246 from left to right.",
            "Put 2 in hundreds, 4 in tens and 6 in ones.",
            "The blocks show 200 + 40 + 6."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Give each digit a home",
            "voice": "315 has 3 hundreds, 1 ten, and 5 ones. Put each digit in its matching place; a zero keeps an empty place.",
            "example": {
              "prompt": "Build 315 with place-value pieces.",
              "spoken": "Build 315 with place-value pieces.",
              "model": "315 has 3 hundreds, 1 ten, and 5 ones. Put each digit in its matching place; a zero keeps an empty place.",
              "success": "You built 315 with the correct place values.",
              "options": [
                {
                  "id": "a",
                  "label": "325",
                  "spoken": "325"
                },
                {
                  "id": "b",
                  "label": "315",
                  "spoken": "315"
                },
                {
                  "id": "c",
                  "label": "314",
                  "spoken": "314"
                }
              ],
              "answer": "b",
              "activity": {
                "mode": "place",
                "instruction": "Choose a digit for each place.",
                "target": 315,
                "places": [
                  100,
                  10,
                  1
                ]
              },
              "grade": 2,
              "standard": [
                "2.NBT.1"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "cave-focus-01-example"
            },
            "steps": [
              "315 starts with 3 hundreds.",
              "Its 1 means one ten. Its 5 means five ones."
            ],
            "takeaway": "300 + 10 + 5 makes 315."
          }
        },
        {
          "prompt": "Build 103 with place-value pieces.",
          "spoken": "Build 103 with place-value pieces.",
          "model": "103 has 1 hundred, 0 tens, and 3 ones. Put each digit in its matching place; a zero keeps an empty place.",
          "success": "You built 103 with the correct place values.",
          "options": [
            {
              "id": "a",
              "label": "113",
              "spoken": "113"
            },
            {
              "id": "b",
              "label": "102",
              "spoken": "102"
            },
            {
              "id": "c",
              "label": "103",
              "spoken": "103"
            }
          ],
          "answer": "c",
          "activity": {
            "mode": "place",
            "instruction": "Choose a digit for each place.",
            "target": 103,
            "places": [
              100,
              10,
              1
            ]
          },
          "grade": 2,
          "standard": [
            "2.NBT.1"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "cave-focus-02",
          "title": "Keep an empty place",
          "subject": "Math",
          "skill": "Build numbers by place",
          "hint": "Look at the middle of 103. No tens means the Tens place needs a 0.",
          "hintVoice": "Zero adds none. The group stays the same size.",
          "workedSteps": [
            "103 starts with one hundred.",
            "There are zero tens. Fill the middle place with 0.",
            "Put 3 in ones. 100 + 0 + 3 = 103."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Keep the zero",
            "voice": "230 has 2 hundreds, 3 tens, and 0 ones. Put each digit in its matching place; a zero keeps an empty place.",
            "example": {
              "prompt": "Build 230 with place-value pieces.",
              "spoken": "Build 230 with place-value pieces.",
              "model": "230 has 2 hundreds, 3 tens, and 0 ones. Put each digit in its matching place; a zero keeps an empty place.",
              "success": "You built 230 with the correct place values.",
              "options": [
                {
                  "id": "a",
                  "label": "230",
                  "spoken": "230"
                },
                {
                  "id": "b",
                  "label": "240",
                  "spoken": "240"
                },
                {
                  "id": "c",
                  "label": "229",
                  "spoken": "229"
                }
              ],
              "answer": "a",
              "activity": {
                "mode": "place",
                "instruction": "Choose a digit for each place.",
                "target": 230,
                "places": [
                  100,
                  10,
                  1
                ]
              },
              "grade": 2,
              "standard": [
                "2.NBT.1"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "cave-focus-02-example"
            },
            "steps": [
              "230 has 2 hundreds and 3 tens.",
              "It has no ones. Put 0 in ones."
            ],
            "takeaway": "A zero keeps the other digits in their places."
          }
        },
        {
          "prompt": "Build the expanded form of 152.",
          "spoken": "Build the expanded form of 152.",
          "model": "The digits in 152 mean one hundred, five tens, and two ones. Write their values as 100 plus 50 plus 2.",
          "success": "The number relationship works.",
          "options": [
            {
              "id": "a",
              "label": "2 / 50 / 100",
              "spoken": "2 / 50 / 100"
            },
            {
              "id": "b",
              "label": "100 / 50 / 2",
              "spoken": "100 / 50 / 2"
            },
            {
              "id": "c",
              "label": "5 / 50 / 2",
              "spoken": "5 / 50 / 2"
            }
          ],
          "answer": "b",
          "activity": {
            "mode": "tiles",
            "instruction": "Build the expanded form of 152.",
            "layout": "equation",
            "slots": [
              {
                "label": "Hundreds"
              },
              {
                "label": "Tens"
              },
              {
                "label": "Ones"
              }
            ],
            "tiles": [
              {
                "id": "p0",
                "text": "2"
              },
              {
                "id": "p1",
                "text": "50"
              },
              {
                "id": "p2",
                "text": "100"
              },
              {
                "id": "p3",
                "text": "5"
              }
            ],
            "solution": [
              "p2",
              "p1",
              "p0"
            ],
            "template": [
              null,
              " + ",
              null,
              " + ",
              null,
              " = 152"
            ]
          },
          "grade": 2,
          "standard": [
            "2.NBT.3"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "cave-focus-03",
          "title": "Build the number as a sum",
          "subject": "Math",
          "skill": "Build numbers by place",
          "hint": "Each ten is worth 10 ones. Which piece is worth the 5 tens in 152?",
          "hintVoice": "One ten has the same value as ten ones. Breaking the ten into ones changes the pieces, but it does not add or remove any value.",
          "workedSteps": [
            "The 1 in 152 means 100.",
            "The 5 means 50. The 2 means 2 ones.",
            "Put 100, 50 and 2 into the sum."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Give each digit its value",
            "voice": "Five hundreds, eight tens, and three ones make 583. Expanded form shows these values separately as 500 plus 80 plus 3.",
            "example": {
              "prompt": "Build the expanded form of 583.",
              "spoken": "Build the expanded form of 583.",
              "model": "Five hundreds, eight tens, and three ones make 583. Expanded form shows these values separately as 500 plus 80 plus 3.",
              "success": "The number relationship works.",
              "options": [
                {
                  "id": "a",
                  "label": "500 / 80 / 3",
                  "spoken": "500 / 80 / 3"
                },
                {
                  "id": "b",
                  "label": "3 / 80 / 500",
                  "spoken": "3 / 80 / 500"
                },
                {
                  "id": "c",
                  "label": "8 / 80 / 3",
                  "spoken": "8 / 80 / 3"
                }
              ],
              "answer": "a",
              "activity": {
                "mode": "tiles",
                "instruction": "Build the expanded form of 583.",
                "layout": "equation",
                "slots": [
                  {
                    "label": "Hundreds"
                  },
                  {
                    "label": "Tens"
                  },
                  {
                    "label": "Ones"
                  }
                ],
                "tiles": [
                  {
                    "id": "p0",
                    "text": "80"
                  },
                  {
                    "id": "p1",
                    "text": "500"
                  },
                  {
                    "id": "p2",
                    "text": "3"
                  },
                  {
                    "id": "p3",
                    "text": "8"
                  }
                ],
                "solution": [
                  "p1",
                  "p0",
                  "p2"
                ],
                "template": [
                  null,
                  " + ",
                  null,
                  " + ",
                  null,
                  " = 583"
                ]
              },
              "grade": 2,
              "standard": [
                "2.NBT.3"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "cave-focus-03-example"
            },
            "steps": [
              "In 583, write 500 for the 5 hundreds.",
              "Write 80 for 8 tens. Write 3 for 3 ones."
            ],
            "takeaway": "500 + 80 + 3 = 583"
          }
        },
        {
          "prompt": "Build the expanded form of 306.",
          "spoken": "Build the expanded form of 306.",
          "model": "In 306, the zero means there are no tens. Keep the tens place: 300 plus 0 plus 6 equals 306.",
          "success": "The number relationship works.",
          "options": [
            {
              "id": "a",
              "label": "6 / 0 / 300",
              "spoken": "6 / 0 / 300"
            },
            {
              "id": "b",
              "label": "30 / 0 / 6",
              "spoken": "30 / 0 / 6"
            },
            {
              "id": "c",
              "label": "300 / 0 / 6",
              "spoken": "300 / 0 / 6"
            }
          ],
          "answer": "c",
          "activity": {
            "mode": "tiles",
            "instruction": "Build the expanded form of 306.",
            "layout": "equation",
            "slots": [
              {
                "label": "Hundreds"
              },
              {
                "label": "Tens"
              },
              {
                "label": "Ones"
              }
            ],
            "tiles": [
              {
                "id": "p0",
                "text": "30"
              },
              {
                "id": "p1",
                "text": "6"
              },
              {
                "id": "p2",
                "text": "0"
              },
              {
                "id": "p3",
                "text": "300"
              }
            ],
            "solution": [
              "p3",
              "p2",
              "p1"
            ],
            "template": [
              null,
              " + ",
              null,
              " + ",
              null,
              " = 306"
            ]
          },
          "grade": 2,
          "standard": [
            "2.NBT.3"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "cave-focus-04",
          "title": "Build a sum with zero tens",
          "subject": "Math",
          "skill": "Build numbers by place",
          "hint": "Read the 0 in the middle of 306. Which piece stands for no tens?",
          "hintVoice": "Zero adds none. The group stays the same size.",
          "workedSteps": [
            "In 306, the 3 means 300.",
            "Zero tens means the middle piece is 0.",
            "The last piece is 6. 300 + 0 + 6 = 306."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Read each place before adding",
            "voice": "In 427, four hundreds are 400, two tens are 20, and seven ones are 7. Together, 400 plus 20 plus 7 equals 427.",
            "example": {
              "prompt": "Build the expanded form of 427.",
              "spoken": "Build the expanded form of 427.",
              "model": "In 427, four hundreds are 400, two tens are 20, and seven ones are 7. Together, 400 plus 20 plus 7 equals 427.",
              "success": "The number relationship works.",
              "options": [
                {
                  "id": "a",
                  "label": "400 / 20 / 7",
                  "spoken": "400 / 20 / 7"
                },
                {
                  "id": "b",
                  "label": "7 / 20 / 400",
                  "spoken": "7 / 20 / 400"
                },
                {
                  "id": "c",
                  "label": "70 / 20 / 7",
                  "spoken": "70 / 20 / 7"
                }
              ],
              "answer": "a",
              "activity": {
                "mode": "tiles",
                "instruction": "Build the expanded form of 427.",
                "layout": "equation",
                "slots": [
                  {
                    "label": "Hundreds"
                  },
                  {
                    "label": "Tens"
                  },
                  {
                    "label": "Ones"
                  }
                ],
                "tiles": [
                  {
                    "id": "p0",
                    "text": "20"
                  },
                  {
                    "id": "p1",
                    "text": "400"
                  },
                  {
                    "id": "p2",
                    "text": "7"
                  },
                  {
                    "id": "p3",
                    "text": "70"
                  }
                ],
                "solution": [
                  "p1",
                  "p0",
                  "p2"
                ],
                "template": [
                  null,
                  " + ",
                  null,
                  " + ",
                  null,
                  " = 427"
                ]
              },
              "grade": 2,
              "standard": [
                "2.NBT.3"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "cave-focus-04-example"
            },
            "steps": [
              "In 427, the 4 means 400.",
              "The 2 means 20. The 7 means 7."
            ],
            "takeaway": "400 + 20 + 7 = 427"
          }
        }
      ],
      "subject": "Math",
      "focus": "Build numbers by place"
    },
    {
      "id": "shore",
      "name": "Sunset Shores",
      "subtitle": "A very silly submarine race",
      "biome": "ocean",
      "color": "#F1A976",
      "art": "shore",
      "lessonIntro": "That submarine has claws! Let’s follow the bright sea course.",
      "finishLine": "No made-up rules needed. Your fourth Race Star shines!",
      "raceStar": true,
      "lessons": [
        {
          "prompt": "Which sentence tells who carries the rope?",
          "spoken": "The river is wide. Thunk carries the rope on his shoulder. Lumi looks for a crossing. Which sentence tells who carries the rope?",
          "model": "The sentence naming Thunk and the rope directly answers who carries it. Use the words in the passage instead of guessing from the scene.",
          "success": "That sentence gives the evidence.",
          "options": [
            {
              "id": "a",
              "label": "The river is wide.",
              "spoken": "The river is wide."
            },
            {
              "id": "b",
              "label": "Lumi looks for a crossing.",
              "spoken": "Lumi looks for a crossing."
            },
            {
              "id": "c",
              "label": "Thunk carries the rope on his shoulder.",
              "spoken": "Thunk carries the rope on his shoulder."
            }
          ],
          "answer": "c",
          "activity": {
            "mode": "evidence",
            "instruction": "Tap the sentence that proves it.",
            "passage": [
              "The river is wide.",
              "Thunk carries the rope on his shoulder.",
              "Lumi looks for a crossing."
            ],
            "correct": 1
          },
          "grade": 2,
          "standard": [
            "RL.2.1"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "shore-focus-01",
          "title": "Find the character",
          "subject": "Reading",
          "skill": "Find the story clue",
          "hint": "Find the sentence that starts with Thunk and tells what he carries.",
          "hintVoice": "Thunk is the name at the start of the sentence.",
          "workedSteps": [
            "Who asks for a character.",
            "“Thunk carries the rope” gives his name and his action.",
            "Choose that sentence."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Who did it?",
            "voice": "The sentence says Thunk pushes the cart.",
            "example": {
              "prompt": "Who can push the cart?",
              "spoken": "Thunk can push the cart. Who is pushing?",
              "model": "The sentence says Thunk pushes the cart.",
              "success": "That sentence gives the evidence.",
              "options": [
                {
                  "id": "a",
                  "label": "Lumi unties the rope.",
                  "spoken": "Lumi unties the rope."
                },
                {
                  "id": "b",
                  "label": "Thunk can push the cart.",
                  "spoken": "Thunk can push the cart."
                }
              ],
              "answer": "b",
              "activity": {
                "mode": "evidence",
                "instruction": "Choose the sentence with the clue.",
                "passage": [
                  "Lumi unties the rope.",
                  "Thunk can push the cart."
                ],
                "correct": 1
              },
              "grade": 2,
              "standard": [
                "RL.2.1"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "shore-focus-01-example"
            },
            "steps": [
              "Who asks for a character.",
              "Find “push the cart.” Who does it? Thunk."
            ],
            "takeaway": "Check that the name and action are in the same sentence."
          }
        },
        {
          "prompt": "Which sentence tells where the map is?",
          "spoken": "Lumi checks her bag. The map is inside the front pocket. Thunk waits beside a shell. Which sentence tells where the map is?",
          "model": "Inside the front pocket is the location of the map. The sentence gives the exact where detail requested by the question.",
          "success": "That sentence gives the evidence.",
          "options": [
            {
              "id": "a",
              "label": "The map is inside the front pocket.",
              "spoken": "The map is inside the front pocket."
            },
            {
              "id": "b",
              "label": "Lumi checks her bag.",
              "spoken": "Lumi checks her bag."
            },
            {
              "id": "c",
              "label": "Thunk waits beside a shell.",
              "spoken": "Thunk waits beside a shell."
            }
          ],
          "answer": "a",
          "activity": {
            "mode": "evidence",
            "instruction": "Tap the sentence that proves it.",
            "passage": [
              "Lumi checks her bag.",
              "The map is inside the front pocket.",
              "Thunk waits beside a shell."
            ],
            "correct": 1
          },
          "grade": 2,
          "standard": [
            "RL.2.1"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "shore-focus-02",
          "title": "Find the hiding place",
          "subject": "Reading",
          "skill": "Find the story clue",
          "hint": "Listen for “the map is.” The words right after it tell the place.",
          "hintVoice": "Lumi checks her bag. The map is inside the front pocket. Thunk waits beside a shell. Which sentence tells where the map is?",
          "workedSteps": [
            "Where asks for a place.",
            "Go past “the map is” to find “inside the front pocket.”",
            "Choose the sentence with that hiding place."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Where is it?",
            "voice": "The sentence names a rock. Lumi sits on it.",
            "example": {
              "prompt": "Where does Lumi sit?",
              "spoken": "Lumi sits on a rock. Where does Lumi sit?",
              "model": "The sentence names a rock. Lumi sits on it.",
              "success": "That sentence gives the evidence.",
              "options": [
                {
                  "id": "a",
                  "label": "Thunk waits on the path.",
                  "spoken": "Thunk waits on the path."
                },
                {
                  "id": "b",
                  "label": "Lumi sits on a rock.",
                  "spoken": "Lumi sits on a rock."
                }
              ],
              "answer": "b",
              "activity": {
                "mode": "evidence",
                "instruction": "Choose the sentence with the clue.",
                "passage": [
                  "Thunk waits on the path.",
                  "Lumi sits on a rock."
                ],
                "correct": 1
              },
              "grade": 2,
              "standard": [
                "RL.2.1"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "shore-focus-02-example"
            },
            "steps": [
              "Look for Lumi and sits.",
              "“On a rock” tells exactly where she sits."
            ],
            "takeaway": "A where clue names a place."
          }
        },
        {
          "prompt": "Which sentence tells why Lumi takes the long path?",
          "spoken": "A fallen tree blocks the short path. Lumi takes the long path beside the river. A red bird flies overhead. Which sentence tells why Lumi takes the long path?",
          "model": "The fallen tree blocks the short path, which explains Lumi's choice. The other sentences tell her action and a nearby detail, not the reason.",
          "success": "That sentence gives the evidence.",
          "options": [
            {
              "id": "a",
              "label": "Lumi takes the long path beside the river.",
              "spoken": "Lumi takes the long path beside the river."
            },
            {
              "id": "b",
              "label": "A fallen tree blocks the short path.",
              "spoken": "A fallen tree blocks the short path."
            },
            {
              "id": "c",
              "label": "A red bird flies overhead.",
              "spoken": "A red bird flies overhead."
            }
          ],
          "answer": "b",
          "activity": {
            "mode": "evidence",
            "instruction": "Tap the sentence that proves it.",
            "passage": [
              "A fallen tree blocks the short path.",
              "Lumi takes the long path beside the river.",
              "A red bird flies overhead."
            ],
            "correct": 0
          },
          "grade": 2,
          "standard": [
            "RL.2.1"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "shore-focus-03",
          "title": "Find the reason",
          "subject": "Reading",
          "skill": "Find the story clue",
          "hint": "Try finishing “Lumi takes the long path because…” Which line gives the reason?",
          "hintVoice": "A fallen tree blocks the short path. Lumi takes the long path beside the river. A red bird flies overhead. Which sentence tells why Lumi takes the long path?",
          "workedSteps": [
            "Lumi takes the long path. Why?",
            "The tree blocks the short path.",
            "Choose the tree sentence. It gives the reason."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "What made that happen?",
            "voice": "The untied shoelace gives the reason for Thunk's stop. The bridge tells where he stops; it does not explain why he stops.",
            "example": {
              "prompt": "Which sentence tells why Thunk stops?",
              "spoken": "Thunk stops near a bridge. His shoelace has come untied. A cloud passes over the sun. Which sentence tells why Thunk stops?",
              "model": "The untied shoelace gives the reason for Thunk's stop. The bridge tells where he stops; it does not explain why he stops.",
              "success": "That sentence gives the evidence.",
              "options": [
                {
                  "id": "a",
                  "label": "Thunk stops near a bridge.",
                  "spoken": "Thunk stops near a bridge."
                },
                {
                  "id": "b",
                  "label": "His shoelace has come untied.",
                  "spoken": "His shoelace has come untied."
                },
                {
                  "id": "c",
                  "label": "A cloud passes over the sun.",
                  "spoken": "A cloud passes over the sun."
                }
              ],
              "answer": "b",
              "activity": {
                "mode": "evidence",
                "instruction": "Tap the sentence that proves it.",
                "passage": [
                  "Thunk stops near a bridge.",
                  "His shoelace has come untied.",
                  "A cloud passes over the sun."
                ],
                "correct": 1
              },
              "grade": 2,
              "standard": [
                "RL.2.1"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "shore-focus-03-example"
            },
            "steps": [
              "Thunk stops at the bridge. Why?",
              "His shoelace is untied. That explains his stop."
            ],
            "takeaway": "Try the word because between the action and the reason."
          }
        },
        {
          "prompt": "Which sentence shows how Lumi responds to the broken bridge?",
          "spoken": "The bridge has a gap in its middle. Lumi lays a strong board across the gap. Thunk carries a green bag. Which sentence shows how Lumi responds to the broken bridge?",
          "model": "Laying a board across the gap is Lumi's response to the broken bridge. The first sentence describes the challenge; the second shows her helpful action.",
          "success": "That sentence gives the evidence.",
          "options": [
            {
              "id": "a",
              "label": "Lumi lays a strong board across the gap.",
              "spoken": "Lumi lays a strong board across the gap."
            },
            {
              "id": "b",
              "label": "The bridge has a gap in its middle.",
              "spoken": "The bridge has a gap in its middle."
            },
            {
              "id": "c",
              "label": "Thunk carries a green bag.",
              "spoken": "Thunk carries a green bag."
            }
          ],
          "answer": "a",
          "activity": {
            "mode": "evidence",
            "instruction": "Tap the sentence that proves it.",
            "passage": [
              "The bridge has a gap in its middle.",
              "Lumi lays a strong board across the gap.",
              "Thunk carries a green bag."
            ],
            "correct": 1
          },
          "grade": 2,
          "standard": [
            "RL.2.3"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "shore-focus-04",
          "title": "Find the helpful action",
          "subject": "Reading",
          "skill": "Find the story clue",
          "hint": "Find what Lumi does about the gap. Look for the action she takes.",
          "hintVoice": "The bridge has a gap in its middle. Lumi lays a strong board across the gap. Thunk carries a green bag. Which sentence shows how Lumi responds to the broken bridge?",
          "workedSteps": [
            "The gap is the problem.",
            "Lumi lays a board across it. That helps the friends cross.",
            "Choose the sentence about the board."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "What did the character do?",
            "voice": "Opening the umbrella is Thunk's response to the rain. Its yellow stripes describe the umbrella, but they do not tell what he does about the challenge.",
            "example": {
              "prompt": "Which sentence shows how Thunk responds to the rain?",
              "spoken": "Rain begins to fall. Thunk opens an umbrella over the map. The umbrella has yellow stripes. Which sentence shows how Thunk responds to the rain?",
              "model": "Opening the umbrella is Thunk's response to the rain. Its yellow stripes describe the umbrella, but they do not tell what he does about the challenge.",
              "success": "That sentence gives the evidence.",
              "options": [
                {
                  "id": "a",
                  "label": "Rain begins to fall.",
                  "spoken": "Rain begins to fall."
                },
                {
                  "id": "b",
                  "label": "Thunk opens an umbrella over the map.",
                  "spoken": "Thunk opens an umbrella over the map."
                },
                {
                  "id": "c",
                  "label": "The umbrella has yellow stripes.",
                  "spoken": "The umbrella has yellow stripes."
                }
              ],
              "answer": "b",
              "activity": {
                "mode": "evidence",
                "instruction": "Tap the sentence that proves it.",
                "passage": [
                  "Rain begins to fall.",
                  "Thunk opens an umbrella over the map.",
                  "The umbrella has yellow stripes."
                ],
                "correct": 1
              },
              "grade": 2,
              "standard": [
                "RL.2.3"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "shore-focus-04-example"
            },
            "steps": [
              "Rain threatens the map.",
              "Thunk opens his umbrella. That action protects it."
            ],
            "takeaway": "Find the action that answers the problem."
          }
        }
      ],
      "subject": "Reading",
      "focus": "Find the story clue"
    },
    {
      "id": "peak",
      "name": "Starlight Peaks",
      "subtitle": "The race to the summit",
      "biome": "mountains",
      "color": "#93ADD9",
      "art": "peak",
      "lessonIntro": "One course left. Lumi will climb with you, step by step.",
      "finishLine": "All five Race Stars shine. The fortress door is open!",
      "raceStar": true,
      "lessons": [
        {
          "prompt": "Measure the stick.",
          "spoken": "This is a ruler drawing, not the physical size on your screen. Measure the stick.",
          "model": "Line up the stick with zero. Its far end reaches 4 on the ruler, so its length is 4 cm. Count spaces, not tick marks.",
          "success": "The length is 4 cm.",
          "options": [
            {
              "id": "a",
              "label": "5 cm",
              "spoken": "5 cm"
            },
            {
              "id": "b",
              "label": "4 cm",
              "spoken": "4 cm"
            },
            {
              "id": "c",
              "label": "3 cm",
              "spoken": "3 cm"
            }
          ],
          "answer": "b",
          "activity": {
            "mode": "measure",
            "instruction": "Choose the number under the far end.",
            "length": 4,
            "unit": "cm",
            "ask": "length"
          },
          "grade": 2,
          "standard": [
            "2.MD.1"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "peak-focus-01",
          "title": "Read the end of the stick",
          "subject": "Math",
          "skill": "Measure from zero",
          "hint": "Find 0 at the start. Read the number directly under the other end of the stick.",
          "hintVoice": "First choose the correct measuring tool. Aligning with zero gives a fair starting point, so the endpoint can then show the object's length.",
          "workedSteps": [
            "The stick starts at 0.",
            "Its far end is above 4.",
            "From 0 to 4 is 4 centimeters."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Start from zero",
            "voice": "Line up the rope with zero. Its far end reaches 7 on the ruler, so its length is 7 cm. Count spaces, not tick marks.",
            "example": {
              "prompt": "Measure the rope.",
              "spoken": "This is a ruler drawing, not the physical size on your screen. Measure the rope.",
              "model": "Line up the rope with zero. Its far end reaches 7 on the ruler, so its length is 7 cm. Count spaces, not tick marks.",
              "success": "The length is 7 cm.",
              "options": [
                {
                  "id": "a",
                  "label": "7 cm",
                  "spoken": "7 cm"
                },
                {
                  "id": "b",
                  "label": "8 cm",
                  "spoken": "8 cm"
                },
                {
                  "id": "c",
                  "label": "6 cm",
                  "spoken": "6 cm"
                }
              ],
              "answer": "a",
              "activity": {
                "mode": "measure",
                "instruction": "Choose the endpoint length.",
                "context": "This is a ruler drawing, not the physical size on your screen.",
                "length": 7,
                "unit": "cm",
                "ask": "length"
              },
              "grade": 2,
              "standard": [
                "2.MD.1"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "peak-focus-01-example"
            },
            "steps": [
              "Find 0 at the start of the rope.",
              "Follow the rope to its end. Read 7 on the ruler."
            ],
            "takeaway": "The rope is 7 centimeters long."
          }
        },
        {
          "prompt": "Measure the shell trail.",
          "spoken": "This is a ruler drawing, not the physical size on your screen. Measure the shell trail.",
          "model": "Line up the shell trail with zero. Its far end reaches 6 on the ruler, so its length is 6 cm. Count spaces, not tick marks.",
          "success": "The length is 6 cm.",
          "options": [
            {
              "id": "a",
              "label": "7 cm",
              "spoken": "7 cm"
            },
            {
              "id": "b",
              "label": "5 cm",
              "spoken": "5 cm"
            },
            {
              "id": "c",
              "label": "6 cm",
              "spoken": "6 cm"
            }
          ],
          "answer": "c",
          "activity": {
            "mode": "measure",
            "instruction": "Choose the number under the far end.",
            "length": 6,
            "unit": "cm",
            "ask": "length"
          },
          "grade": 2,
          "standard": [
            "2.MD.1"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "peak-focus-02",
          "title": "Measure a shell trail",
          "subject": "Math",
          "skill": "Measure from zero",
          "hint": "Start at zero. Follow the shell trail to its far end, then look down to the ruler.",
          "hintVoice": "First choose the correct measuring tool. Aligning with zero gives a fair starting point, so the endpoint can then show the object's length.",
          "workedSteps": [
            "The trail starts at 0.",
            "Look straight down from its far end to 6.",
            "Its length is 6 centimeters."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Read the endpoint",
            "voice": "Line up the ribbon with zero. Its far end reaches 9 on the ruler, so its length is 9 cm. Count spaces, not tick marks.",
            "example": {
              "prompt": "Measure the ribbon.",
              "spoken": "This is a ruler drawing, not the physical size on your screen. Measure the ribbon.",
              "model": "Line up the ribbon with zero. Its far end reaches 9 on the ruler, so its length is 9 cm. Count spaces, not tick marks.",
              "success": "The length is 9 cm.",
              "options": [
                {
                  "id": "a",
                  "label": "9 cm",
                  "spoken": "9 cm"
                },
                {
                  "id": "b",
                  "label": "10 cm",
                  "spoken": "10 cm"
                },
                {
                  "id": "c",
                  "label": "8 cm",
                  "spoken": "8 cm"
                }
              ],
              "answer": "a",
              "activity": {
                "mode": "measure",
                "instruction": "Choose the endpoint length.",
                "context": "This is a ruler drawing, not the physical size on your screen.",
                "length": 9,
                "unit": "cm",
                "ask": "length"
              },
              "grade": 2,
              "standard": [
                "2.MD.1"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "peak-focus-02-example"
            },
            "steps": [
              "Find the end of the ribbon, then the mark below it.",
              "From 0 to 9 is 9 centimeters."
            ],
            "takeaway": "Each space on this ruler is 1 centimeter."
          }
        },
        {
          "prompt": "How much longer is the first ribbon?",
          "spoken": "This is a ruler drawing, not the physical size on your screen. How much longer is the first ribbon?",
          "model": "Both lengths begin at zero. The first is 8 cm, and the second is 5 cm. Their difference is 3 cm.",
          "success": "The difference is 3 cm.",
          "options": [
            {
              "id": "a",
              "label": "3 cm",
              "spoken": "3 cm"
            },
            {
              "id": "b",
              "label": "4 cm",
              "spoken": "4 cm"
            },
            {
              "id": "c",
              "label": "2 cm",
              "spoken": "2 cm"
            }
          ],
          "answer": "a",
          "activity": {
            "mode": "measure",
            "instruction": "Choose how many centimeters the top strip sticks out.",
            "length": 8,
            "unit": "cm",
            "ask": "difference",
            "secondLength": 5
          },
          "grade": 2,
          "standard": [
            "2.MD.4",
            "2.MD.5"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "peak-focus-03",
          "title": "Find the extra length",
          "subject": "Math",
          "skill": "Measure from zero",
          "hint": "Start at 5, where the short ribbon ends. Count the extra spaces up to the long ribbon’s end.",
          "hintVoice": "Count the empty spaces.",
          "workedSteps": [
            "The ribbons end at 5 and 8.",
            "Count the spaces from 5 to 8. There are 3.",
            "8 − 5 = 3 centimeters longer."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Measure the part sticking out",
            "voice": "Both lengths begin at zero. The first is 10 cm, and the second is 4 cm. Their difference is 6 cm.",
            "example": {
              "prompt": "How much longer is the first rope?",
              "spoken": "This is a ruler drawing, not the physical size on your screen. How much longer is the first rope?",
              "model": "Both lengths begin at zero. The first is 10 cm, and the second is 4 cm. Their difference is 6 cm.",
              "success": "The difference is 6 cm.",
              "options": [
                {
                  "id": "a",
                  "label": "7 cm",
                  "spoken": "7 cm"
                },
                {
                  "id": "b",
                  "label": "6 cm",
                  "spoken": "6 cm"
                },
                {
                  "id": "c",
                  "label": "5 cm",
                  "spoken": "5 cm"
                }
              ],
              "answer": "b",
              "activity": {
                "mode": "measure",
                "instruction": "Choose the length difference.",
                "context": "This is a ruler drawing, not the physical size on your screen.",
                "length": 10,
                "unit": "cm",
                "ask": "difference",
                "secondLength": 4
              },
              "grade": 2,
              "standard": [
                "2.MD.4",
                "2.MD.5"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "peak-focus-03-example"
            },
            "steps": [
              "The short rope ends at 4. The long rope ends at 10.",
              "Count just the extra spaces from 4 to 10."
            ],
            "takeaway": "10 − 4 = 6 centimeters longer."
          }
        },
        {
          "prompt": "How much longer is the first rope?",
          "spoken": "This is a ruler drawing, not the physical size on your screen. How much longer is the first rope?",
          "model": "Both lengths begin at zero. The first is 11 cm, and the second is 7 cm. Their difference is 4 cm.",
          "success": "The difference is 4 cm.",
          "options": [
            {
              "id": "a",
              "label": "5 cm",
              "spoken": "5 cm"
            },
            {
              "id": "b",
              "label": "3 cm",
              "spoken": "3 cm"
            },
            {
              "id": "c",
              "label": "4 cm",
              "spoken": "4 cm"
            }
          ],
          "answer": "c",
          "activity": {
            "mode": "measure",
            "instruction": "Choose how many centimeters the top strip sticks out.",
            "length": 11,
            "unit": "cm",
            "ask": "difference",
            "secondLength": 7
          },
          "grade": 2,
          "standard": [
            "2.MD.4",
            "2.MD.5"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "peak-focus-04",
          "title": "Compare two ropes",
          "subject": "Math",
          "skill": "Measure from zero",
          "hint": "The short rope stops at 7. Count the extra spaces from 7 to the long rope’s end.",
          "hintVoice": "Count the empty spaces.",
          "workedSteps": [
            "The short rope stops at 7. The long one stops at 11.",
            "Count from 7 to 11. There are 4 extra spaces.",
            "11 − 7 = 4 centimeters longer."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Compare the two endpoints",
            "voice": "Both lengths begin at zero. The first is 9 cm, and the second is 6 cm. Their difference is 3 cm.",
            "example": {
              "prompt": "How much longer is the first ribbon?",
              "spoken": "This is a ruler drawing, not the physical size on your screen. How much longer is the first ribbon?",
              "model": "Both lengths begin at zero. The first is 9 cm, and the second is 6 cm. Their difference is 3 cm.",
              "success": "The difference is 3 cm.",
              "options": [
                {
                  "id": "a",
                  "label": "4 cm",
                  "spoken": "4 cm"
                },
                {
                  "id": "b",
                  "label": "2 cm",
                  "spoken": "2 cm"
                },
                {
                  "id": "c",
                  "label": "3 cm",
                  "spoken": "3 cm"
                }
              ],
              "answer": "c",
              "activity": {
                "mode": "measure",
                "instruction": "Choose the length difference.",
                "context": "This is a ruler drawing, not the physical size on your screen.",
                "length": 9,
                "unit": "cm",
                "ask": "difference",
                "secondLength": 6
              },
              "grade": 2,
              "standard": [
                "2.MD.4",
                "2.MD.5"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "peak-focus-04-example"
            },
            "steps": [
              "Start at the shorter ribbon’s end, 6.",
              "Stop at the longer end, 9. Count the 3 spaces."
            ],
            "takeaway": "9 − 6 = 3 centimeters longer."
          }
        }
      ],
      "subject": "Math",
      "focus": "Measure from zero"
    },
    {
      "id": "fortress",
      "name": "Grumble’s Fortress",
      "subtitle": "Make the Great Star shine",
      "biome": "fortress",
      "color": "#A79CDA",
      "art": "fortress",
      "lessonIntro": "Lumi races. You play. Let’s bring the whole trophy home.",
      "finishLine": "You made the Great Star shine. The Kingdom Games are back!",
      "raceStar": false,
      "lessons": [
        {
          "prompt": "What happens first?",
          "spoken": "First, Lumi gets a map. Then, Lumi sails. What happens first?",
          "model": "First tells us what comes before the next event. Lumi gets a map first.",
          "success": "That sentence gives the evidence.",
          "options": [
            {
              "id": "a",
              "label": "First, Lumi gets a map.",
              "spoken": "First, Lumi gets a map."
            },
            {
              "id": "b",
              "label": "Then, Lumi sails.",
              "spoken": "Then, Lumi sails."
            }
          ],
          "answer": "a",
          "activity": {
            "mode": "evidence",
            "instruction": "Choose the sentence with the clue.",
            "passage": [
              "First, Lumi gets a map.",
              "Then, Lumi sails."
            ],
            "correct": 0
          },
          "grade": 2,
          "standard": [
            "RL.2.5"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "fortress-focus-01",
          "title": "Find the beginning",
          "subject": "Reading",
          "skill": "Put story events in order",
          "hint": "Look for the event that has already happened when Lumi starts sailing.",
          "hintVoice": "First means the event at the beginning.",
          "workedSteps": [
            "First points to the beginning.",
            "Lumi gets her map before she sails.",
            "Choose the sentence about the map."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Find what happens first",
            "voice": "Thunk is stuck. That is why Lumi helps.",
            "example": {
              "prompt": "Which event comes first?",
              "spoken": "Thunk is stuck. Lumi helps Thunk. Who is stuck?",
              "model": "Thunk is stuck. That is why Lumi helps.",
              "success": "That sentence gives the evidence.",
              "options": [
                {
                  "id": "a",
                  "label": "Thunk is stuck.",
                  "spoken": "Thunk is stuck."
                },
                {
                  "id": "b",
                  "label": "Lumi helps Thunk.",
                  "spoken": "Lumi helps Thunk."
                }
              ],
              "answer": "a",
              "activity": {
                "mode": "evidence",
                "instruction": "Choose the sentence with the clue.",
                "passage": [
                  "Thunk is stuck.",
                  "Lumi helps Thunk."
                ],
                "correct": 0
              },
              "grade": 2,
              "standard": [
                "RL.2.5"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "fortress-focus-01-example"
            },
            "steps": [
              "Thunk gets stuck first.",
              "Lumi can help because he is already stuck."
            ],
            "takeaway": "Ask which event has to happen before the other."
          }
        },
        {
          "prompt": "Put these story panels in order.",
          "spoken": "Lumi finds an unlit lantern. She puts in a new light. The lantern shines again. Put these story panels in order.",
          "model": "The unlit lantern introduces the problem. Putting in a new light is the solving action. The lantern shining again completes the story.",
          "success": "The order matches the goal.",
          "options": [
            {
              "id": "a",
              "label": "Lumi finds an unlit lantern. / She puts in a new light. / The lantern shines again.",
              "spoken": "Lumi finds an unlit lantern. / She puts in a new light. / The lantern shines again."
            },
            {
              "id": "b",
              "label": "The lantern shines again. / She puts in a new light. / Lumi finds an unlit lantern.",
              "spoken": "The lantern shines again. / She puts in a new light. / Lumi finds an unlit lantern."
            },
            {
              "id": "c",
              "label": "She puts in a new light. / The lantern shines again. / Lumi finds an unlit lantern.",
              "spoken": "She puts in a new light. / The lantern shines again. / Lumi finds an unlit lantern."
            }
          ],
          "answer": "a",
          "activity": {
            "mode": "tiles",
            "instruction": "Put these story panels in order.",
            "layout": "sequence",
            "slots": [
              {
                "label": "First"
              },
              {
                "label": "Next"
              },
              {
                "label": "Last"
              }
            ],
            "tiles": [
              {
                "id": "p0",
                "text": "The lantern shines again."
              },
              {
                "id": "p1",
                "text": "Lumi finds an unlit lantern."
              },
              {
                "id": "p2",
                "text": "She puts in a new light."
              }
            ],
            "solution": [
              "p1",
              "p2",
              "p0"
            ],
            "passage": [
              "Lumi finds an unlit lantern.",
              "She puts in a new light.",
              "The lantern shines again."
            ]
          },
          "grade": 2,
          "standard": [
            "RL.2.5"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "fortress-focus-02",
          "title": "Put a story back together",
          "subject": "Reading",
          "skill": "Put story events in order",
          "hint": "Start with the problem. What has happened before Lumi can fix the lantern?",
          "hintVoice": "First means the event at the beginning.",
          "workedSteps": [
            "First, Lumi finds an unlit lantern.",
            "Next, she puts in a new light.",
            "Last, the lantern shines."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Problem, action, ending",
            "voice": "Rain creates the problem by soaking the map. Lumi dries it, and the friends can read again. The ending shows the problem has been resolved.",
            "example": {
              "prompt": "Put these story panels in order.",
              "spoken": "Rain soaks the map. Lumi dries it near the warm lantern. The friends can read the route again. Put these story panels in order.",
              "model": "Rain creates the problem by soaking the map. Lumi dries it, and the friends can read again. The ending shows the problem has been resolved.",
              "success": "The order matches the goal.",
              "options": [
                {
                  "id": "a",
                  "label": "The friends can read the route. / Lumi dries the map. / Rain soaks the map.",
                  "spoken": "The friends can read the route. / Lumi dries the map. / Rain soaks the map."
                },
                {
                  "id": "b",
                  "label": "Lumi dries the map. / The friends can read the route. / Rain soaks the map.",
                  "spoken": "Lumi dries the map. / The friends can read the route. / Rain soaks the map."
                },
                {
                  "id": "c",
                  "label": "Rain soaks the map. / Lumi dries the map. / The friends can read the route.",
                  "spoken": "Rain soaks the map. / Lumi dries the map. / The friends can read the route."
                }
              ],
              "answer": "c",
              "activity": {
                "mode": "tiles",
                "instruction": "Put these story panels in order.",
                "layout": "sequence",
                "slots": [
                  {
                    "label": "First"
                  },
                  {
                    "label": "Next"
                  },
                  {
                    "label": "Last"
                  }
                ],
                "tiles": [
                  {
                    "id": "p0",
                    "text": "Lumi dries the map."
                  },
                  {
                    "id": "p1",
                    "text": "The friends can read the route."
                  },
                  {
                    "id": "p2",
                    "text": "Rain soaks the map."
                  }
                ],
                "solution": [
                  "p2",
                  "p0",
                  "p1"
                ],
                "passage": [
                  "Rain soaks the map.",
                  "Lumi dries it near the warm lantern.",
                  "The friends can read the route again."
                ]
              },
              "grade": 2,
              "standard": [
                "RL.2.5"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "fortress-focus-02-example"
            },
            "steps": [
              "First the rain soaks the map.",
              "Lumi dries it. Now the friends can read it."
            ],
            "takeaway": "Put the problem before the action that fixes it."
          }
        },
        {
          "prompt": "Put these story panels in order.",
          "spoken": "A bag spills seeds onto the path. Thunk ties the bag closed. The seeds stay inside as he walks. Put these story panels in order.",
          "model": "The spill begins the problem. Tying the bag closed is Thunk's action. The final panel shows the result: the seeds stay inside.",
          "success": "The order matches the goal.",
          "options": [
            {
              "id": "a",
              "label": "The seeds stay inside. / Thunk ties the bag closed. / A bag spills seeds.",
              "spoken": "The seeds stay inside. / Thunk ties the bag closed. / A bag spills seeds."
            },
            {
              "id": "b",
              "label": "A bag spills seeds. / Thunk ties the bag closed. / The seeds stay inside.",
              "spoken": "A bag spills seeds. / Thunk ties the bag closed. / The seeds stay inside."
            },
            {
              "id": "c",
              "label": "Thunk ties the bag closed. / The seeds stay inside. / A bag spills seeds.",
              "spoken": "Thunk ties the bag closed. / The seeds stay inside. / A bag spills seeds."
            }
          ],
          "answer": "b",
          "activity": {
            "mode": "tiles",
            "instruction": "Put these story panels in order.",
            "layout": "sequence",
            "slots": [
              {
                "label": "First"
              },
              {
                "label": "Next"
              },
              {
                "label": "Last"
              }
            ],
            "tiles": [
              {
                "id": "p0",
                "text": "Thunk ties the bag closed."
              },
              {
                "id": "p1",
                "text": "The seeds stay inside."
              },
              {
                "id": "p2",
                "text": "A bag spills seeds."
              }
            ],
            "solution": [
              "p2",
              "p0",
              "p1"
            ],
            "passage": [
              "A bag spills seeds onto the path.",
              "Thunk ties the bag closed.",
              "The seeds stay inside as he walks."
            ]
          },
          "grade": 2,
          "standard": [
            "RL.2.5"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "fortress-focus-03",
          "title": "Find the action in the middle",
          "subject": "Reading",
          "skill": "Put story events in order",
          "hint": "Start with the spill. What does Thunk do next to keep the seeds inside?",
          "hintVoice": "First means the event at the beginning.",
          "workedSteps": [
            "First, the bag spills.",
            "Next, Thunk ties it closed.",
            "Last, the seeds stay inside."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Look for the middle step",
            "voice": "Folding puts the edges together, pressing makes a crease, and opening reveals it. The crease cannot be inspected before the fold has been made.",
            "example": {
              "prompt": "Put the paper-folding steps in order.",
              "spoken": "Fold the paper in half. Press the folded edge flat. Open the paper to see the crease. Put the paper-folding steps in order.",
              "model": "Folding puts the edges together, pressing makes a crease, and opening reveals it. The crease cannot be inspected before the fold has been made.",
              "success": "The order matches the goal.",
              "options": [
                {
                  "id": "a",
                  "label": "Open the paper to see the crease. / Press the fold flat. / Fold the paper in half.",
                  "spoken": "Open the paper to see the crease. / Press the fold flat. / Fold the paper in half."
                },
                {
                  "id": "b",
                  "label": "Fold the paper in half. / Press the fold flat. / Open the paper to see the crease.",
                  "spoken": "Fold the paper in half. / Press the fold flat. / Open the paper to see the crease."
                },
                {
                  "id": "c",
                  "label": "Press the fold flat. / Open the paper to see the crease. / Fold the paper in half.",
                  "spoken": "Press the fold flat. / Open the paper to see the crease. / Fold the paper in half."
                }
              ],
              "answer": "b",
              "activity": {
                "mode": "tiles",
                "instruction": "Put the paper-folding steps in order.",
                "layout": "sequence",
                "slots": [
                  {
                    "label": "First"
                  },
                  {
                    "label": "Next"
                  },
                  {
                    "label": "Last"
                  }
                ],
                "tiles": [
                  {
                    "id": "p0",
                    "text": "Press the fold flat."
                  },
                  {
                    "id": "p1",
                    "text": "Fold the paper in half."
                  },
                  {
                    "id": "p2",
                    "text": "Open the paper to see the crease."
                  }
                ],
                "solution": [
                  "p1",
                  "p0",
                  "p2"
                ],
                "passage": [
                  "Fold the paper in half.",
                  "Press the folded edge flat.",
                  "Open the paper to see the crease."
                ]
              },
              "grade": 2,
              "standard": [
                "RI.2.3"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "fortress-focus-03-example"
            },
            "steps": [
              "First fold the paper. Then press the edge.",
              "Open it last. Now you can see the crease."
            ],
            "takeaway": "The middle action makes the ending possible."
          }
        },
        {
          "prompt": "Put the story panels in order.",
          "spoken": "Lumi finds a gap in the bridge. Thunk brings a board to cover it. The friends cross safely on the new bridge. Put the story panels in order.",
          "model": "The beginning introduces the gap. Next, Thunk brings a board to solve the problem. The ending shows the friends safely crossing on their repaired bridge.",
          "success": "The order matches the goal.",
          "options": [
            {
              "id": "a",
              "label": "They cross on the new bridge. / Thunk brings a board. / Lumi finds a gap in the bridge.",
              "spoken": "They cross on the new bridge. / Thunk brings a board. / Lumi finds a gap in the bridge."
            },
            {
              "id": "b",
              "label": "Thunk brings a board. / They cross on the new bridge. / Lumi finds a gap in the bridge.",
              "spoken": "Thunk brings a board. / They cross on the new bridge. / Lumi finds a gap in the bridge."
            },
            {
              "id": "c",
              "label": "Lumi finds a gap in the bridge. / Thunk brings a board. / They cross on the new bridge.",
              "spoken": "Lumi finds a gap in the bridge. / Thunk brings a board. / They cross on the new bridge."
            }
          ],
          "answer": "c",
          "activity": {
            "mode": "tiles",
            "instruction": "Put the story panels in order.",
            "layout": "sequence",
            "slots": [
              {
                "label": "First"
              },
              {
                "label": "Next"
              },
              {
                "label": "Last"
              }
            ],
            "tiles": [
              {
                "id": "p0",
                "text": "They cross on the new bridge."
              },
              {
                "id": "p1",
                "text": "Lumi finds a gap in the bridge."
              },
              {
                "id": "p2",
                "text": "Thunk brings a board."
              }
            ],
            "solution": [
              "p1",
              "p2",
              "p0"
            ],
            "passage": [
              "Lumi finds a gap in the bridge.",
              "Thunk brings a board to cover it.",
              "The friends cross safely on the new bridge."
            ]
          },
          "grade": 2,
          "standard": [
            "RL.2.5"
          ],
          "visual": {
            "type": "grade2"
          },
          "id": "fortress-focus-04",
          "title": "Finish the bridge story",
          "subject": "Reading",
          "skill": "Put story events in order",
          "hint": "Start with the problem at the bridge. What do the friends need before they can cross?",
          "hintVoice": "First means the event at the beginning.",
          "workedSteps": [
            "First, Lumi finds the gap.",
            "Next, Thunk brings a board to cover it.",
            "Last, the friends can cross safely."
          ],
          "scaffolds": [],
          "teaching": {
            "title": "Check the ending",
            "voice": "The unlit lantern introduces the problem. Putting in a new light is the solving action. The lantern shining again completes the story.",
            "example": {
              "prompt": "Put these story panels in order.",
              "spoken": "Lumi finds an unlit lantern. She puts in a new light. The lantern shines again. Put these story panels in order.",
              "model": "The unlit lantern introduces the problem. Putting in a new light is the solving action. The lantern shining again completes the story.",
              "success": "The order matches the goal.",
              "options": [
                {
                  "id": "a",
                  "label": "Lumi finds an unlit lantern. / She puts in a new light. / The lantern shines again.",
                  "spoken": "Lumi finds an unlit lantern. / She puts in a new light. / The lantern shines again."
                },
                {
                  "id": "b",
                  "label": "The lantern shines again. / She puts in a new light. / Lumi finds an unlit lantern.",
                  "spoken": "The lantern shines again. / She puts in a new light. / Lumi finds an unlit lantern."
                },
                {
                  "id": "c",
                  "label": "She puts in a new light. / The lantern shines again. / Lumi finds an unlit lantern.",
                  "spoken": "She puts in a new light. / The lantern shines again. / Lumi finds an unlit lantern."
                }
              ],
              "answer": "a",
              "activity": {
                "mode": "tiles",
                "instruction": "Put these story panels in order.",
                "layout": "sequence",
                "slots": [
                  {
                    "label": "First"
                  },
                  {
                    "label": "Next"
                  },
                  {
                    "label": "Last"
                  }
                ],
                "tiles": [
                  {
                    "id": "p0",
                    "text": "The lantern shines again."
                  },
                  {
                    "id": "p1",
                    "text": "Lumi finds an unlit lantern."
                  },
                  {
                    "id": "p2",
                    "text": "She puts in a new light."
                  }
                ],
                "solution": [
                  "p1",
                  "p2",
                  "p0"
                ],
                "passage": [
                  "Lumi finds an unlit lantern.",
                  "She puts in a new light.",
                  "The lantern shines again."
                ]
              },
              "grade": 2,
              "standard": [
                "RL.2.5"
              ],
              "visual": {
                "type": "grade2"
              },
              "id": "fortress-focus-04-example"
            },
            "steps": [
              "An unlit lantern is the problem.",
              "Lumi puts in a light. The lantern shines."
            ],
            "takeaway": "Read your panels in order. Does the action explain the ending?"
          }
        }
      ],
      "subject": "Reading",
      "focus": "Put story events in order"
    }
  ],
  "story": [],
  "curriculumVersion": "grade2-focus-6.1.0",
  "grade": 2
};
  if (typeof module !== 'undefined' && module.exports) module.exports = content;
  root.STAR_CUP_CONTENT = content;
})(typeof window !== 'undefined' ? window : globalThis);
