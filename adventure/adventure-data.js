// ==========================================
// 2D ADVENTURE - GAME DATA
// ==========================================

// --- 1. MAP LAYOUT ---
// 0 = Walkable Path
// 1 = Wall / Obstacle
// 2 = Encounter (Trivia Question)
// 3 = Start Point
// 4 = End Point (Finish Line)


// ==========================================
// BAPTIST CATECHISM QUESTION BANK
// ==========================================
// This array contains 50 questions and answers derived from the Baptist Catechism.
// You can copy and paste this directly into your game's state management or data file.

const adventureTrivia = [
    // ------------------------------------------
    // SECTION 1: God and the Scriptures
    // ------------------------------------------
    { question: "Who is the first and chiefest being?", answer: "God" },
    { question: "Ought everyone to believe there is a God?", answer: "Yes" },
    { question: "How may we know there is a God?", answer: "The light of nature and the works of creation declare it" },
    { question: "What is the Word of God?", answer: "The Holy Scriptures of the Old and New Testaments" },
    { question: "What do the Scriptures principally teach?", answer: "What man is to believe concerning God and what duty God requires of man" },
    { question: "What is God?", answer: "God is a Spirit, infinite, eternal, and unchangeable" },
    { question: "Are there more Gods than one?", answer: "There is but one only, the living and true God" },
    { question: "How many persons are there in the Godhead?", answer: "Three: the Father, the Son, and the Holy Spirit" },
    { question: "What are the decrees of God?", answer: "His eternal purpose, according to the counsel of His will" },
    { question: "How does God execute His decrees?", answer: "In the works of creation and providence" },

    // ------------------------------------------
    // SECTION 2: Creation and the Fall
    // ------------------------------------------
    { question: "What is the work of creation?", answer: "God making all things of nothing, by the word of His power" },
    { question: "How did God create man?", answer: "Male and female, after His own image" },
    { question: "What are God's works of providence?", answer: "His preserving and governing all His creatures" },
    { question: "Did our first parents continue in the estate wherein they were created?", answer: "No, they sinned against God and fell from it" },
    { question: "What is sin?", answer: "Any want of conformity unto, or transgression of, the law of God" },
    { question: "What was the sin whereby our first parents fell?", answer: "Eating the forbidden fruit" },
    { question: "Did all mankind fall in Adam's first transgression?", answer: "Yes, all descending from him sinned in him" },
    { question: "Into what estate did the fall bring mankind?", answer: "Into an estate of sin and misery" },
    { question: "What is the misery of the estate whereinto man fell?", answer: "Mankind lost communion with God and are under His wrath" },

    // ------------------------------------------
    // SECTION 3: Christ the Redeemer
    // ------------------------------------------
    { question: "Did God leave all mankind to perish in the estate of sin and misery?", answer: "No, He elected some to everlasting life" },
    { question: "Who is the Redeemer of God's elect?", answer: "The only Redeemer is the Lord Jesus Christ" },
    { question: "How did Christ, being the Son of God, become man?", answer: "By taking to Himself a true body and a reasonable soul" },
    { question: "What offices does Christ execute as our Redeemer?", answer: "The offices of a prophet, priest, and king" },
    { question: "How does Christ execute the office of a prophet?", answer: "By revealing to us the will of God for our salvation" },
    { question: "How does Christ execute the office of a priest?", answer: "By offering Himself as a sacrifice to satisfy divine justice" },
    { question: "How does Christ execute the office of a king?", answer: "In subduing us to Himself, ruling, and defending us" },
    { question: "Wherein did Christ's humiliation consist?", answer: "In being born in a low condition, undergoing the wrath of God, and the death of the cross" },
    { question: "Wherein consists Christ's exaltation?", answer: "In His rising from the dead on the third day and ascending into heaven" },

    // ------------------------------------------
    // SECTION 4: Salvation and the Spirit
    // ------------------------------------------
    { question: "How are we made partakers of the redemption purchased by Christ?", answer: "By the application of it to us by His Holy Spirit" },
    { question: "How does the Spirit apply to us the redemption purchased by Christ?", answer: "By working faith in us, and uniting us to Christ" },
    { question: "What is effectual calling?", answer: "The work of God's Spirit, persuading and enabling us to embrace Jesus Christ" },
    { question: "What benefits do they that are effectually called partake of in this life?", answer: "Justification, adoption, and sanctification" },
    { question: "What is justification?", answer: "An act of God's free grace, pardoning our sins and accepting us as righteous" },
    { question: "What is adoption?", answer: "An act of God's free grace, receiving us into the number of the sons of God" },
    { question: "What is sanctification?", answer: "The work of God's free grace, renewing us in the whole man after the image of God" },
    { question: "What benefits accompany justification, adoption, and sanctification?", answer: "Assurance of God's love, peace of conscience, and joy in the Holy Spirit" },
    { question: "What benefits do believers receive from Christ at death?", answer: "Their souls are made perfect in holiness and pass into glory" },
    { question: "What benefits do believers receive from Christ at the resurrection?", answer: "They shall be openly acknowledged, acquitted, and made perfectly blessed" },

    // ------------------------------------------
    // SECTION 5: The Law and the Ten Commandments
    // ------------------------------------------
    { question: "What is the duty which God requires of man?", answer: "Obedience to His revealed will" },
    { question: "What did God at first reveal to man for the rule of his obedience?", answer: "The moral law" },
    { question: "Where is the moral law summarily comprehended?", answer: "In the ten commandments" },
    { question: "What is the sum of the ten commandments?", answer: "To love the Lord our God with all our heart, and our neighbor as ourselves" },
    { question: "What is the first commandment?", answer: "Thou shalt have no other gods before me" },
    { question: "What is required in the first commandment?", answer: "To know and acknowledge God to be the only true God" },
    { question: "What is forbidden in the first commandment?", answer: "Denying, or not worshiping and glorifying the true God" },
    { question: "What is the second commandment?", answer: "Thou shalt not make unto thee any graven image" },
    { question: "What is required in the second commandment?", answer: "Keeping pure all religious worship and ordinances as God has appointed" },
    { question: "What is the third commandment?", answer: "Thou shalt not take the name of the Lord thy God in vain" },
    { question: "What is required in the third commandment?", answer: "The holy and reverent use of God's names, titles, and attributes" },
    { question: "What is the fourth commandment?", answer: "Remember the Sabbath day, to keep it holy" }
];

// --- 3. VISUAL ASSETS (EMOJIS) ---
// Easily swap these out to change the theme of the map
const TILE_VISUALS = {
    WALKABLE: "",      // Empty space
    WALL: "🌲",        // Trees act as walls
    ENCOUNTER: "❓",   // Mystery box / question mark
    START: "🏠",       // Starting house
    END: "🏆",         // Trophy/Finish line
    PLAYER: "🚶‍♂️"      // The character
};