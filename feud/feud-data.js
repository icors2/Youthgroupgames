// ==========================================
// YOUTH GROUP FEUD - GAME DATA
// ==========================================
// Easily swap this JSON array out with Bible trivia, youth group jokes, etc.
const gameContent = [
    {
        question: "Name one of the two parts of the Word of God",
        answers: [
            { text: "Old Testament", points: 50 },
            { text: "New Testament", points: 50 }
        ]
    },
    {
        question: "Name an attribute of God mentioned in the Catechism",
        answers: [
            { text: "Infinite", points: 25 },
            { text: "Eternal", points: 20 },
            { text: "Unchangeable", points: 15 },
            { text: "Holy", points: 15 },
            { text: "Wise", points: 10 },
            { text: "Powerful / Good", points: 15 }
        ]
    },
    {
        question: "Name one of the three persons of the Trinity",
        answers: [
            { text: "The Father", points: 35 },
            { text: "The Son", points: 35 },
            { text: "The Holy Spirit", points: 30 }
        ]
    },
    {
        question: "Name something God created on the days of Creation",
        answers: [
            { text: "Light / Dark", points: 20 },
            { text: "Sky / Sea", points: 20 },
            { text: "Land / Plants", points: 20 },
            { text: "Sun / Moon / Stars", points: 15 },
            { text: "Animals", points: 15 },
            { text: "Man", points: 10 }
        ]
    },
    {
        question: "How did God create man?",
        answers: [
            { text: "Male and Female", points: 40 },
            { text: "After His own image", points: 30 },
            { text: "In Knowledge", points: 15 },
            { text: "In Righteousness", points: 15 }
        ]
    },
    {
        question: "Name a consequence of the Fall of Man",
        answers: [
            { text: "Loss of communion with God", points: 35 },
            { text: "His Wrath and Curse", points: 30 },
            { text: "Miseries in this life", points: 20 },
            { text: "Death / Hell", points: 15 }
        ]
    },
    {
        question: "What does every sin deserve?",
        answers: [
            { text: "God's Wrath", points: 40 },
            { text: "God's Curse", points: 30 },
            { text: "Punishment in this life", points: 15 },
            { text: "Punishment in the life to come", points: 15 }
        ]
    },
    {
        question: "Name one of the three offices of Christ",
        answers: [
            { text: "Prophet", points: 34 },
            { text: "Priest", points: 33 },
            { text: "King", points: 33 }
        ]
    },
    {
        question: "Name a part of Christ's Humiliation",
        answers: [
            { text: "Born in a low condition", points: 25 },
            { text: "Made under the law", points: 20 },
            { text: "Endured miseries / wrath", points: 20 },
            { text: "Death on the cross", points: 20 },
            { text: "Buried", points: 15 }
        ]
    },
    {
        question: "Name a part of Christ's Exaltation",
        answers: [
            { text: "Rising from the dead", points: 30 },
            { text: "Ascending into heaven", points: 25 },
            { text: "Sitting at the right hand", points: 25 },
            { text: "Coming to judge the world", points: 20 }
        ]
    },
    {
        question: "Name a benefit of Effectual Calling in this life",
        answers: [
            { text: "Justification", points: 35 },
            { text: "Adoption", points: 35 },
            { text: "Sanctification", points: 30 }
        ]
    },
    {
        question: "Name a benefit that accompanies Justification",
        answers: [
            { text: "Assurance of God's love", points: 35 },
            { text: "Peace of conscience", points: 30 },
            { text: "Joy in the Holy Spirit", points: 20 },
            { text: "Increase of grace", points: 15 }
        ]
    },
    {
        question: "What happens to believers at death?",
        answers: [
            { text: "Souls made perfect in holiness", points: 40 },
            { text: "Pass immediately into glory", points: 30 },
            { text: "Bodies rest in graves", points: 30 }
        ]
    },
    {
        question: "What happens to believers at the Resurrection?",
        answers: [
            { text: "Raised up in glory", points: 35 },
            { text: "Openly acknowledged", points: 35 },
            { text: "Made perfectly blessed", points: 30 }
        ]
    },
    {
        question: "Name one of the first four Commandments (Duties to God)",
        answers: [
            { text: "No other gods", points: 30 },
            { text: "No graven images / idols", points: 30 },
            { text: "Don't take His name in vain", points: 20 },
            { text: "Keep the Sabbath holy", points: 20 }
        ]
    },
    {
        question: "Name one of the last six Commandments (Duties to Man)",
        answers: [
            { text: "Honor father and mother", points: 25 },
            { text: "Do not murder", points: 25 },
            { text: "Do not commit adultery", points: 20 },
            { text: "Do not steal", points: 15 },
            { text: "Do not bear false witness", points: 10 },
            { text: "Do not covet", points: 5 }
        ]
    },
    {
        question: "What does the First Commandment require of us?",
        answers: [
            { text: "To know God", points: 35 },
            { text: "To acknowledge God", points: 35 },
            { text: "To worship & glorify Him", points: 30 }
        ]
    },
    {
        question: "What does the Second Commandment forbid?",
        answers: [
            { text: "Worshipping God by images", points: 50 },
            { text: "Any other way not in His Word", points: 50 }
        ]
    },
    {
        question: "What is required in the Third Commandment?",
        answers: [
            { text: "Holy/reverent use of His names", points: 30 },
            { text: "Reverence of His titles", points: 25 },
            { text: "Reverence of His attributes", points: 25 },
            { text: "Reverence of His ordinances", points: 20 }
        ]
    },
    {
        question: "What does the Fourth Commandment require on the Sabbath?",
        answers: [
            { text: "Resting from worldly employments", points: 40 },
            { text: "Public exercises of worship", points: 30 },
            { text: "Private exercises of worship", points: 30 }
        ]
    },
    {
        question: "Who is specifically mentioned in the Fifth Commandment?",
        answers: [
            { text: "Father", points: 50 },
            { text: "Mother", points: 50 }
        ]
    },
    {
        question: "What does the Sixth Commandment forbid?",
        answers: [
            { text: "Taking away our own life", points: 50 },
            { text: "Taking the life of our neighbor unjustly", points: 50 }
        ]
    }
];