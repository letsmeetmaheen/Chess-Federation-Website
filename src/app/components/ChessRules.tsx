import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, Search } from 'lucide-react';
import Header from './Header';

type Group = { en: string; bn: string; names: string[]; explainer: string; explainerBn: string };
const groups: Group[] = [
 {en:'Basic Movement Rules',bn:'মৌলিক চালের নিয়ম',names:['King Movement','Queen Movement','Rook Movement','Bishop Movement','Knight Movement','Pawn Movement','Pawn First Move (Two-Square Move)','Pawn Capture','Diagonal Movement','Legal Move','Illegal Move','Occupied Square Rule','Piece Capture Rule','Own Piece Blocking Rule','King Safety Rule'],explainer:'Pieces follow distinct movement patterns. Sliding pieces stop at blockers; a move is legal only if it does not leave your own king in check.',explainerBn:'প্রতিটি গুটির চলার ধরন আলাদা। লম্বা পথে চলা গুটি বাধায় থামে; নিজের রাজাকে চেকে ফেলে এমন চাল বৈধ নয়।'},
 {en:'Special Chess Rules',bn:'বিশেষ দাবার নিয়ম',names:['Castling','Kingside Castling','Queenside Castling','En Passant','Pawn Promotion','Queen Promotion','Rook Promotion','Bishop Promotion','Knight Promotion','Underpromotion','Double Pawn Advance','Castling Rights','En Passant Target Rule'],explainer:'Special moves have strict conditions. Castling must not cross check; en passant is available only on the immediate reply; promotion is compulsory on the last rank.',explainerBn:'বিশেষ চালের নির্দিষ্ট শর্ত আছে। চেকের ঘর পেরিয়ে ক্যাসলিং চলে না; এন পাসাঁ শুধু পরের চালেই করা যায়; শেষ সারিতে প্যাদা উন্নীত করতেই হয়।'},
 {en:'Check & Checkmate Rules',bn:'চেক ও চেকমেটের নিয়ম',names:['Check','Double Check','Checkmate','Stalemate','Check Evasion','Discovered Check','Double Discovered Check','Perpetual Check','Illegal King Move','King Cannot Move Into Check','Adjacent Kings Rule'],explainer:'A king may never remain in check. Checkmate ends the game; stalemate is a draw when the player to move has no legal move but is not checked.',explainerBn:'রাজাকে কখনো চেকে রাখা যায় না। চেকমেটে খেলা শেষ; চালের খেলোয়াড়ের বৈধ চাল না থাকলেও রাজা চেকে না থাকলে স্টেলমেট ও ড্র।'},
 {en:'Draw Rules',bn:'ড্র-এর নিয়ম',names:['Stalemate Draw','Threefold Repetition','Fivefold Repetition','50-Move Rule','75-Move Rule','Insufficient Material','Dead Position','Draw by Agreement','Draw by Mutual Consent','Claimable Draw','Automatic Draw'],explainer:'Some draws must be claimed (threefold repetition, 50 moves); others are automatic (fivefold repetition, 75 moves, dead position). Exact FIDE conditions matter.',explainerBn:'কিছু ড্র দাবি করতে হয় (তিনবার একই অবস্থান, ৫০ চাল); কিছু স্বয়ংক্রিয় (পাঁচবার একই অবস্থান, ৭৫ চাল, dead position)। FIDE-এর শর্ত প্রযোজ্য।'},
 {en:'Tournament Rules (FIDE)',bn:'টুর্নামেন্টের নিয়ম (FIDE)',names:['Touch-Move Rule','Piece Adjustment Rule',"J’adoube Rule",'Illegal Move Penalty','Clock Pressing Rule','Time Forfeit','Flag Fall','Resignation Rule','Draw Offer Rule','Draw Claim Rule','Arbiter Intervention','Recording Moves Rule','Handshake Etiquette','Mobile Phone Rule','Electronic Device Rule','Spectator Conduct Rule','Playing Area Rule','Late Arrival Rule'],explainer:'Over-the-board events use FIDE Laws plus event regulations. Penalties, default time, device policy and recording exemptions can depend on the announced time control and event rules.',explainerBn:'সামনাসামনি খেলায় FIDE Laws ও tournament regulations মানতে হয়। শাস্তি, default time, ডিভাইস নীতি এবং চাল লেখার ছাড় সময় নিয়ন্ত্রণ/ঘোষিত নিয়মে নির্ভর করতে পারে।'},
 {en:'Chess Clock Rules',bn:'দাবার ঘড়ির নিয়ম',names:['Time Control','Classical Time Control','Rapid Time Control','Blitz Time Control','Bullet Time Control','Increment','Delay','Overtime','Flag Fall','Clock Malfunction Rule','Time Scramble Rules'],explainer:'Time controls specify base time and any increment or delay. FIDE over-the-board rapid and blitz have defined thresholds; “bullet” is an informal online term.',explainerBn:'সময় নিয়ন্ত্রণে মূল সময়, increment বা delay নির্ধারিত থাকে। FIDE rapid ও blitz-এর নির্দিষ্ট সীমা আছে; “bullet” অনলাইন প্রচলিত শব্দ।'},
 {en:'Chess Notation Rules',bn:'দাবার চাললিপি',names:['Algebraic Notation (SAN)','Figurine Algebraic Notation (FAN)','Long Algebraic Notation (LAN)','Coordinate Notation (UCI)','Check Symbol (+)','Checkmate Symbol (#)','Capture Symbol (x)','Castling Notation (O-O)','Queenside Castling Notation (O-O-O)','Promotion Notation (=Q)','Annotation Symbols (!, ?, !!, ??, !?, ?!)'],explainer:'Notation records moves and results in a standard readable form. SAN is common for people; UCI coordinates are commonly used by software. Annotation marks are commentary, not move laws.',explainerBn:'চাললিপি মানসম্মতভাবে চাল ও ফল নথিভুক্ত করে। মানুষের জন্য SAN প্রচলিত; সফটওয়্যারে UCI coordinate চলে। !, ? ইত্যাদি বিশ্লেষণের মন্তব্য, চালের আইন নয়।'},
 {en:'Position & Board Rules',bn:'বোর্ড ও অবস্থানের নিয়ম',names:['Starting Position','Board Orientation','White Moves First','Rank and File Identification','Piece Placement','Position Legality','FEN Position Format','Repetition Position Identification','Side-to-Move Rule','Move Number Rule'],explainer:'Correct setup has a light square at each player’s right. Files are a–h and ranks 1–8 from White’s perspective. FEN stores a position and turn metadata.',explainerBn:'সঠিক বোর্ডে প্রত্যেকের ডান কোণে সাদা ঘর থাকে। সাদার দৃষ্টিতে file a–h ও rank 1–8। FEN বোর্ডের অবস্থান ও চালসংক্রান্ত তথ্য ধরে।'},
 {en:'Advanced Chess Concepts & Tactical Patterns',bn:'উন্নত কৌশল ও tactical pattern',names:['Pin','Absolute Pin','Relative Pin','Fork','Royal Fork','Skewer','Discovered Attack','Double Attack','Deflection','Decoy','Interference','Clearance','Overloading','Removing the Defender','Zwischenzug','X-Ray Attack','Back Rank Mate','Smothered Mate','Arabian Mate',"Anastasia’s Mate","Boden’s Mate","Scholar’s Mate","Fool’s Mate"],explainer:'These are strategic or tactical ideas and familiar mating patterns—not separate FIDE laws. The board arrows illustrate a possible motif; real positions vary.',explainerBn:'এগুলো কৌশলগত ধারণা বা পরিচিত mate pattern—আলাদা FIDE আইন নয়। বোর্ডের তীর একটি উদাহরণ দেখায়; বাস্তব অবস্থান ভিন্ন হতে পারে।'},
 {en:'Tournament Format Rules',bn:'টুর্নামেন্ট format',names:['Swiss System','Round Robin','Knockout System','Team Match Rules','Tie-Break Rules','Buchholz System','Sonneborn-Berger System','Armageddon Rules','Pairing Rules','Bye Rules','Default Win','Default Loss'],explainer:'Formats and tie-breaks are specified in each event’s regulations. Check the published pairing, scoring, bye, default and playoff policies before play.',explainerBn:'প্রতিটি প্রতিযোগিতার regulations-এ format ও tie-break নির্ধারিত থাকে। খেলার আগে pairing, scoring, bye, default ও playoff-এর প্রকাশিত নীতি দেখুন।'},
];

// Topic-by-topic descriptions. FIDE law descriptions follow the current Laws;
// strategy and tournament entries are clearly framed as concepts/practices.
const notes: Record<string, [string, string]> = {
 'King Movement':['The king moves one square in any direction, but never onto an attacked square.','রাজা যেকোনো দিকে এক ঘর চলে, তবে আক্রমণের ঘরে যেতে পারে না।'],
 'Queen Movement':['The queen slides any distance on a clear rank, file or diagonal.','রানি খালি সারি, কলাম বা কর্ণ বরাবর যেকোনো দূরত্ব চলে।'],
 'Rook Movement':['The rook slides any distance along a clear rank or file.','নৌকা খালি সারি বা কলাম বরাবর যেকোনো দূরত্ব চলে।'],
 'Bishop Movement':['The bishop slides diagonally and remains on its starting square colour.','উজির কর্ণ বরাবর চলে এবং সবসময় একই রঙের ঘরে থাকে।'],
 'Knight Movement':['A knight moves two squares then one sideways; it can jump over pieces.','ঘোড়া একদিকে দুই ও লম্বভাবে এক ঘর চলে; অন্য গুটির ওপর লাফাতে পারে।'],
 'Pawn Movement':['A pawn advances one square forward to an empty square; it cannot move backward.','প্যাদা সামনে খালি ঘরে এক ঘর এগোয়; পেছনে যেতে পারে না।'],
 'Pawn First Move (Two-Square Move)':['From its original square, a pawn may move one or two squares if both are clear.','শুরুর ঘর থেকে প্যাদা এক বা দুই ঘর যেতে পারে, যদি পথ খালি থাকে।'],
 'Pawn Capture':['Pawns capture one square diagonally forward, not straight ahead.','প্যাদা সামনে তির্যক এক ঘরে গুটি খায়, সোজা সামনে নয়।'],
 'Diagonal Movement':['Bishops and queens slide diagonally; pawns capture diagonally forward.','উজির ও রানি কর্ণে চলে; প্যাদা সামনে তির্যক ঘরে গুটি খায়।'],
 'Legal Move':['A legal move obeys piece movement and leaves your own king safe.','বৈধ চাল গুটির চলার নিয়ম মেনে নিজের রাজাকে নিরাপদ রাখে।'],
 'Illegal Move':['A move is illegal if it breaks a movement rule or leaves your king in check.','চালের নিয়ম ভাঙলে বা নিজের রাজাকে চেকে রাখলে চাল অবৈধ।'],
 'Occupied Square Rule':['You cannot move onto a friendly piece; capture an enemy piece to occupy its square.','নিজ গুটির ঘরে যাওয়া যায় না; প্রতিপক্ষের গুটি মেরে সেই ঘরে যাওয়া যায়।'],
 'Piece Capture Rule':['A captured enemy piece is removed and the capturing piece takes its square.','প্রতিপক্ষের গুটি বোর্ড থেকে সরিয়ে তার ঘরে আক্রমণকারী গুটি বসে।'],
 'Own Piece Blocking Rule':['Rooks, bishops and queens cannot pass through occupied squares; knights can jump.','নৌকা, উজির ও রানি গুটির ওপর দিয়ে যেতে পারে না; ঘোড়া পারে।'],
 'King Safety Rule':['You may not make a move that leaves your king attacked.','নিজের রাজাকে আক্রমণে রেখে কোনো চাল দেওয়া যায় না।'],
 'Castling':['Move king two squares toward an unmoved rook, then place that rook beside it. The path must be clear and king cannot be in, cross, or enter check.','রাজাকে না-চলা নৌকার দিকে দুই ঘর সরিয়ে নৌকাকে পাশে আনুন। পথ খালি থাকবে এবং রাজা চেকে/চেকের ঘর পেরিয়ে/চেকে গিয়ে ক্যাসলিং করতে পারে না।'],
 'Kingside Castling':['White: Ke1–g1, Rh1–f1; Black: Ke8–g8, Rh8–f8, if all castling conditions hold.','শর্ত মানলে সাদা: রাজা e1–g1, নৌকা h1–f1; কালো: e8–g8, h8–f8।'],
 'Queenside Castling':['White: Ke1–c1, Ra1–d1; Black: Ke8–c8, Ra8–d8, if all castling conditions hold.','শর্ত মানলে সাদা: রাজা e1–c1, নৌকা a1–d1; কালো: e8–c8, a8–d8।'],
 'En Passant':['Capture a pawn that just advanced two squares past yours, as if it moved one; only on the immediately following move.','প্রতিপক্ষের প্যাদা দুই ঘর এগিয়ে পাশ কাটালে এক ঘর চলেছে ধরে মারুন; শুধু পরের চালেই সুযোগ থাকে।'],
 'Pawn Promotion':['On reaching the last rank a pawn must become a queen, rook, bishop or knight of its colour.','শেষ সারিতে পৌঁছালে প্যাদা একই রঙের রানি, নৌকা, উজির বা ঘোড়া হবে।'],
 'Queen Promotion':['Choosing a queen is the usual promotion, but not compulsory.','রানিতে উন্নীত করা প্রচলিত, তবে বাধ্যতামূলক নয়।'],
 'Rook Promotion':['A pawn may promote to a rook, sometimes avoiding stalemate.','প্যাদা নৌকায় উন্নীত হতে পারে—কখনো এতে স্টেলমেট এড়ানো যায়।'],
 'Bishop Promotion':['A pawn may promote to a bishop when its colour-bound diagonal is useful.','কর্ণের সুবিধার জন্য প্যাদা উজিরে উন্নীত হতে পারে।'],
 'Knight Promotion':['A knight promotion can give a unique check or fork immediately.','ঘোড়ায় উন্নীত হলে সঙ্গে সঙ্গে বিশেষ চেক বা fork হতে পারে।'],
 'Underpromotion':['Promotion to rook, bishop or knight instead of queen is legal and can be best.','রানির বদলে নৌকা, উজির বা ঘোড়ায় উন্নীত হওয়াও বৈধ এবং ভালো হতে পারে।'],
 'Double Pawn Advance':['The two-square first move is allowed only through empty squares and creates a one-move en-passant opportunity.','প্রথম চালের দুই ঘর এগোনো খালি পথে বৈধ; এতে এক চালের en passant সুযোগ হতে পারে।'],
 'Castling Rights':['A king loses both castling rights after moving; a rook loses that side’s right if it moves or is captured on its home square.','রাজা চললে দুই পাশের অধিকার যায়; শুরুর ঘরের নৌকা চললে বা মারা পড়লে সেই পাশের অধিকার যায়।'],
 'En Passant Target Rule':['The skipped square after a two-square pawn move is a capture target for one reply only.','প্যাদার দুই ঘরের চালে বাদ পড়া ঘরে শুধু প্রতিপক্ষের পরের চালেই en passant করা যায়।'],
 'Check':['The king is attacked; answer by moving it, capturing the attacker, or blocking the line if possible.','রাজা আক্রমণে। রাজা সরিয়ে, আক্রমণকারী মেরে বা সম্ভব হলে পথ আটকে জবাব দিন।'],
 'Double Check':['Two attackers check the king simultaneously; a king move is the only legal response.','একসঙ্গে দুই গুটি রাজাকে চেক দিলে রাজা সরানোই একমাত্র বৈধ জবাব।'],
 'Checkmate':['The king is checked and no legal move can end the check; the game ends.','রাজা চেকে এবং কোনো বৈধ চালেই বাঁচতে পারে না; খেলা শেষ।'],
 'Stalemate':['The player to move has no legal move but is not checked; the game is drawn.','চালের খেলোয়াড়ের বৈধ চাল নেই, কিন্তু রাজা চেকে নয়; খেলা ড্র।'],
 'Check Evasion':['Escape check by king move, capture, or interposition when the checking line can be blocked.','রাজা সরিয়ে, আক্রমণকারী মেরে বা সম্ভব হলে মাঝখানে গুটি দিয়ে চেক ঠেকান।'],
 'Discovered Check':['Moving a piece reveals a rook, bishop or queen attack on the enemy king.','একটি গুটি সরলে পেছনের নৌকা, উজির বা রানির আক্রমণ খুলে রাজা চেকে পড়ে।'],
 'Double Discovered Check':['One move uncovers two checking attacks, often by the moving piece and a revealed piece.','এক চালেই সরানো গুটি ও পেছনের গুটি—দুই দিক থেকে চেক তৈরি হয়।'],
 'Perpetual Check':['Repeated checks may force repetition or a draw agreement; it is a strategy, not a separate automatic rule.','বারবার চেক দিয়ে repetition বা সম্মত ড্র আদায় করা কৌশল; আলাদা স্বয়ংক্রিয় আইন নয়।'],
 'Illegal King Move':['A king cannot move to a square attacked by an enemy piece.','প্রতিপক্ষের আক্রমণের ঘরে রাজা যেতে পারে না।'],
 'King Cannot Move Into Check':['The king is never allowed to enter or remain on an attacked square.','রাজা আক্রমণের ঘরে যেতে বা সেখানে থাকতে পারে না।'],
 'Adjacent Kings Rule':['Kings cannot be on neighbouring squares because each attacks the other.','রাজারা পাশাপাশি ঘরে থাকতে পারে না; তাতে তারা পরস্পরকে আক্রমণ করে।'],
 'Stalemate Draw':['Stalemate ends the game immediately as a draw.','স্টেলমেটে খেলা সঙ্গে সঙ্গে ড্র হয়।'],
 'Threefold Repetition':['A player may claim a draw when the same position and same possible moves occur for a third time.','একই চালের পালা ও একই সম্ভাবনাসহ অবস্থান তৃতীয়বার হলে ড্র দাবি করা যায়।'],
 'Fivefold Repetition':['The game is automatically drawn when the same position occurs five times.','একই অবস্থান পাঁচবার হলে খেলা স্বয়ংক্রিয়ভাবে ড্র হয়।'],
 '50-Move Rule':['A player may claim a draw after 50 moves by each side without a pawn move or capture.','প্যাদা চাল বা capture ছাড়া উভয় পক্ষ ৫০টি করে চাল দিলে ড্র দাবি করা যায়।'],
 '75-Move Rule':['After 75 moves each without pawn movement or capture the game is drawn automatically, unless the last move checkmates.','প্যাদা চাল বা capture ছাড়া প্রত্যেকে ৭৫ চাল দিলে স্বয়ংক্রিয় ড্র—শেষ চালে mate হলে ব্যতিক্রম।'],
 'Insufficient Material':['A draw applies if no legal sequence can checkmate, for example king versus king.','কোনো বৈধ ধারায় mate অসম্ভব হলে ড্র; যেমন রাজা বনাম রাজা।'],
 'Dead Position':['A position is drawn if checkmate cannot be reached by any possible legal sequence.','কোনো বৈধ চালের ধারায় mate অসম্ভব হলে সেটি dead position এবং ড্র।'],
 'Draw by Agreement':['Players may agree to draw after both have made at least one move, subject to event regulations.','দুই পক্ষ অন্তত এক চাল দেওয়ার পর সম্মতিতে ড্র করতে পারে; event rules-ও মানতে হবে।'],
 'Draw by Mutual Consent':['Both players accept a draw offer using the event’s procedure.','প্রতিযোগিতার পদ্ধতিতে উভয় খেলোয়াড় ড্র প্রস্তাব মেনে নেয়।'],
 'Claimable Draw':['Threefold repetition and the 50-move rule require a correct player claim.','তিনবার repetition ও ৫০-চালের ড্র খেলোয়াড়কে সঠিকভাবে দাবি করতে হয়।'],
 'Automatic Draw':['Dead position, fivefold repetition and 75-move rule end in an automatic draw.','Dead position, পাঁচবার repetition ও ৭৫-চালের নিয়মে স্বয়ংক্রিয় ড্র হয়।'],
 'Touch-Move Rule':['Intentionally touch your own movable piece and you must move it; touch a capturable enemy piece intending capture and you must capture it.','ইচ্ছাকৃতভাবে নিজের চালযোগ্য গুটি ছুঁলে সেটি চালতে হয়; মারার ইচ্ছায় প্রতিপক্ষের গুটি ছুঁলে সম্ভব হলে সেটি মারতে হয়।'],
 'Piece Adjustment Rule':['On your turn, first announce your intent before straightening a piece on its square.','নিজের চালে গুটি ঠিক করার আগে উদ্দেশ্য জানাতে হয়।'],
 'J’adoube Rule':['Say “j’adoube” (“I adjust”) before adjusting a piece, to distinguish it from a move intention.','গুটি ঠিক করার আগে “j’adoube” (“গুটি ঠিক করছি”) বলে চালের উদ্দেশ্য নেই জানান।'],
 'Illegal Move Penalty':['The arbiter applies the current penalty procedure for the event and time control; repeated offences can bring stronger penalties.','arbiter event ও সময় নিয়ন্ত্রণ অনুযায়ী শাস্তি দেন; পুনরাবৃত্ত অপরাধে শাস্তি বাড়তে পারে।'],
 'Clock Pressing Rule':['After moving, press your clock with the same hand; the move is normally completed when the clock is pressed.','চাল শেষে একই হাত দিয়ে ঘড়ি চাপুন; সাধারণত ঘড়ি চাপলেই চাল সম্পূর্ণ হয়।'],
 'Time Forfeit':['Flag fall normally loses, except when the opponent cannot checkmate by any legal sequence.','সময় শেষ হলে সাধারণত হার; তবে প্রতিপক্ষের পক্ষে কোনো বৈধভাবে mate অসম্ভব হলে ড্র।'],
 'Flag Fall':['Flag fall means a player’s clock time expired; the arbiter checks the position and rules before deciding the result.','Flag fall মানে সময় শেষ; arbiter অবস্থান ও নিয়ম দেখে ফল নির্ধারণ করেন।'],
 'Resignation Rule':['Resignation ends the game as a loss unless the opponent has no possible legal checkmate, in which case it is drawn.','Resign করলে হার; তবে প্রতিপক্ষের কোনো বৈধ mate সম্ভব না হলে ড্র।'],
 'Draw Offer Rule':['Offer after making your move and before pressing the clock; the offer remains until answered or game end.','চাল দেওয়ার পর ঘড়ি চাপার আগে ড্র প্রস্তাব দিন; জবাব বা খেলা শেষ না হওয়া পর্যন্ত প্রস্তাব থাকে।'],
 'Draw Claim Rule':['Stop the clock and call the arbiter, stating the basis for a claimable draw.','ঘড়ি থামিয়ে arbiter ডাকুন এবং দাবি-যোগ্য ড্রর কারণ জানান।'],
 'Arbiter Intervention':['The arbiter enforces the Laws, resolves claims and records incidents under event regulations.','arbiter আইন প্রয়োগ, দাবি মীমাংসা ও ঘটনা নথিভুক্ত করেন।'],
 'Recording Moves Rule':['Players record moves throughout the game unless the Laws or time control provide an exemption.','আইন বা সময় নিয়ন্ত্রণে ছাড় না থাকলে পুরো খেলায় চাল লিখতে হয়।'],
 'Handshake Etiquette':['A handshake is customary courtesy, not a condition for a valid result.','হ্যান্ডশেক প্রচলিত সৌজন্য, বৈধ ফলের শর্ত নয়।'],
 'Mobile Phone Rule':['An unauthorised phone in the playing venue can incur penalties; follow the event’s announced policy.','খেলার স্থানে অনুমোদনহীন ফোনে শাস্তি হতে পারে; event-এর ঘোষিত নীতি মানুন।'],
 'Electronic Device Rule':['Unauthorised electronic devices are restricted in the playing venue, subject to permitted exceptions.','খেলার স্থানে অননুমোদিত ইলেকট্রনিক ডিভাইস সীমিত; অনুমোদিত ব্যতিক্রম মানুন।'],
 'Spectator Conduct Rule':['Spectators must not advise, signal, distract or interfere with play.','দর্শক চালের পরামর্শ/ইশারা, বিরক্তি বা খেলায় হস্তক্ষেপ করতে পারেন না।'],
 'Playing Area Rule':['Only authorised people may enter the controlled playing area.','নিয়ন্ত্রিত খেলার এলাকায় শুধু অনুমোদিত ব্যক্তিরা প্রবেশ করতে পারেন।'],
 'Late Arrival Rule':['Default time and consequences are announced in event regulations; check them before the round.','default সময় ও ফল event rules-এ জানানো হয়; রাউন্ডের আগে দেখে নিন।'],
 'Time Control':['The event states base time and any per-move increment or delay.','event-এ মূল সময় এবং চালপ্রতি increment/delay বলা থাকে।'],
 'Classical Time Control':['Classical means longer-form play; exact limits depend on the event regulations.','Classical দীর্ঘ সময়ের খেলা; নির্দিষ্ট সীমা event rules-এ থাকে।'],
 'Rapid Time Control':['FIDE rapid: each player’s time is over 10 and under 60 minutes, counting 60 increments.','FIDE rapid: increment-সহ খেলোয়াড়প্রতি সময় ১০ মিনিটের বেশি, ৬০ মিনিটের কম।'],
 'Blitz Time Control':['FIDE blitz: each player has 10 minutes or less, counting 60 increments.','FIDE blitz: increment-সহ খেলোয়াড়প্রতি সময় ১০ মিনিট বা কম।'],
 'Bullet Time Control':['Bullet is an informal online label, often about one minute per player; not a separate FIDE OTB class.','Bullet অনলাইন প্রচলিত নাম, প্রায়ই খেলোয়াড়প্রতি এক মিনিট; আলাদা FIDE সামনাসামনি শ্রেণি নয়।'],
 'Increment':['A fixed time is added to the player’s clock after each move.','প্রতিটি চালের পরে ঘড়িতে নির্ধারিত সময় যোগ হয়।'],
 'Delay':['The clock waits for a set delay before the player’s main time decreases.','মূল সময় কমার আগে ঘড়ি নির্দিষ্ট delay অপেক্ষা করে।'],
 'Overtime':['Some controls add a new time period after a move/time checkpoint.','কিছু time control-এ নির্দিষ্ট ধাপের পর নতুন সময় যোগ হয়।'],
 'Clock Malfunction Rule':['Stop the clock and summon the arbiter, who verifies time and repairs or replaces it.','ঘড়ি থামিয়ে arbiter ডাকুন; তিনি সময় যাচাই করে ঘড়ি ঠিক/বদলাবেন।'],
 'Time Scramble Rules':['Time scramble is a low-time situation, not a separate law; normal clock and arbiter procedures apply.','সময় খুব কমে যাওয়া আলাদা আইন নয়; স্বাভাবিক ঘড়ি ও arbiter পদ্ধতি চলে।'],
 'Algebraic Notation (SAN)':['SAN writes a piece and destination square, with capture/check/promotion marks and disambiguation as needed.','SAN-এ গুটি ও গন্তব্য ঘর, capture/check/promotion চিহ্ন এবং দরকারে গুটির পরিচয় লেখা হয়।'],
 'Figurine Algebraic Notation (FAN)':['FAN uses piece glyphs such as ♘ and ♕ instead of piece letters.','FAN-এ অক্ষরের বদলে ♘, ♕-এর মতো গুটির চিহ্ন ব্যবহৃত হয়।'],
 'Long Algebraic Notation (LAN)':['LAN records origin and destination, for example Ng1-f3.','LAN-এ শুরুর ও শেষের ঘর লেখা হয়; যেমন Ng1-f3।'],
 'Coordinate Notation (UCI)':['UCI encodes origin and destination squares, such as e2e4; promotion adds the piece letter.','UCI-তে শুরুর ও শেষের ঘর লেখা হয়, যেমন e2e4; promotion-এ গুটির অক্ষর যোগ হয়।'],
 'Check Symbol (+)':['A plus sign after a move commonly marks check.','চালের পরে + চিহ্ন সাধারণত check বোঝায়।'],
 'Checkmate Symbol (#)':['A hash after a move commonly marks checkmate.','চালের পরে # চিহ্ন সাধারণত checkmate বোঝায়।'],
 'Capture Symbol (x)':['The x marks a capture, such as Bxe5.','x দিয়ে capture বোঝায়; যেমন Bxe5।'],
 'Castling Notation (O-O)':['O-O records kingside castling.','O-O দিয়ে kingside castling লেখা হয়।'],
 'Queenside Castling Notation (O-O-O)':['O-O-O records queenside castling.','O-O-O দিয়ে queenside castling লেখা হয়।'],
 'Promotion Notation (=Q)':['The equals sign and piece record promotion, for example e8=Q.','= ও গুটির চিহ্নে promotion লেখা হয়; যেমন e8=Q।'],
 'Annotation Symbols (!, ?, !!, ??, !?, ?!)':['These are analyst comments on move quality, not official move rules.','এগুলো চালের মান নিয়ে বিশ্লেষকের মন্তব্য, সরকারি চালের আইন নয়।'],
 'Starting Position':['Each side starts with 16 pieces; queen begins on her own colour.','প্রতি পক্ষে ১৬ গুটি; রানি নিজের রঙের ঘরে থাকে।'],
 'Board Orientation':['The near right-hand corner square must be light: “white on right.”','কাছের ডান কোণের ঘর সাদা হবে—“white on right”।'],
 'White Moves First':['White makes the first move; players then alternate.','সাদা প্রথম চাল দেয়; এরপর পালাক্রমে চাল চলে।'],
 'Rank and File Identification':['Ranks are 1–8 and files a–h from White’s perspective.','সাদার দৃষ্টিতে rank ১–৮ ও file a–h।'],
 'Piece Placement':['Back rank is rook, knight, bishop, queen, king, bishop, knight, rook; pawns stand ahead.','পেছনের সারি নৌকা-ঘোড়া-উজির-রানি-রাজা-উজির-ঘোড়া-নৌকা; সামনে প্যাদা।'],
 'Position Legality':['A legal position must arise from legal play; kings cannot both be in check.','বৈধ অবস্থান বৈধ চাল থেকে আসে; দুই রাজা একসঙ্গে চেকে থাকতে পারে না।'],
 'FEN Position Format':['FEN text stores pieces, side to move, castling/en-passant rights, halfmove clock and move number.','FEN-এ গুটি, কার চাল, castling/en-passant অধিকার, halfmove clock ও চাল নম্বর থাকে।'],
 'Repetition Position Identification':['Repetition requires the same side to move and the same legal possibilities, including castling/en-passant rights.','repetition-এ একই পক্ষের চাল ও একই বৈধ সম্ভাবনা লাগে; castling/en-passant অধিকারও গণ্য।'],
 'Side-to-Move Rule':['Only the player whose turn it is may move.','যার চাল, শুধু সেই পক্ষই চাল দিতে পারে।'],
 'Move Number Rule':['A move number pairs White’s move with Black’s reply in the scoresheet.','চাল নম্বরে সাদার চাল ও কালোর জবাব একসঙ্গে থাকে।'],
 'Pin':['A piece is tactically constrained because moving exposes a more valuable target behind it.','গুটি সরলে পেছনের বেশি মূল্যবান লক্ষ্য আক্রান্ত হয় বলে সেটি কৌশলে আটকে থাকে।'],
 'Absolute Pin':['A pinned piece cannot legally move if it would expose its king to check.','সরলে রাজা চেকে পড়বে—এমন pinned গুটি বৈধভাবে নড়তে পারে না।'],
 'Relative Pin':['A piece may move, but doing so exposes a valuable piece such as the queen.','গুটি সরতে পারে, তবে তাতে রানি-জাতীয় মূল্যবান গুটি আক্রান্ত হয়।'],
 'Fork':['One move attacks two or more enemy targets at once.','এক চালে একসঙ্গে দুই বা ততোধিক লক্ষ্য আক্রমণ হয়।'],
 'Royal Fork':['A fork attacks the king and another valuable target.','fork-এ রাজা ও আরেকটি মূল্যবান লক্ষ্য একসঙ্গে আক্রান্ত হয়।'],
 'Skewer':['Attack a valuable piece so it moves and exposes a piece behind it.','মূল্যবান গুটিকে সরতে বাধ্য করে পেছনের গুটি জেতার আক্রমণ।'],
 'Discovered Attack':['Move one piece to reveal an attack by a piece behind it.','একটি গুটি সরিয়ে পেছনের গুটির আক্রমণ খুলে দেওয়া।'],
 'Double Attack':['One move creates two threats, often forcing material gain.','এক চাল থেকে দুটি হুমকি তৈরি হয়, প্রায়ই গুটি জেতার সুযোগ আসে।'],
 'Deflection':['Force a defender away from the target or line it must protect.','রক্ষাকারী গুটিকে পাহারার লক্ষ্য বা রেখা থেকে সরতে বাধ্য করা।'],
 'Decoy':['Lure an enemy piece onto a vulnerable square.','প্রতিপক্ষের গুটিকে দুর্বল ঘরে টেনে আনা।'],
 'Interference':['Interrupt a defensive line by placing a piece between cooperating defenders.','রক্ষাকারী গুটির মাঝখানে গুটি বসিয়ে তাদের সংযোগ কেটে দেওয়া।'],
 'Clearance':['Vacate a square or line so another piece can use it.','অন্য গুটির জন্য ঘর বা রেখা খালি করা।'],
 'Overloading':['Exploit a defender that has too many duties to fulfil at once.','এক রক্ষাকারীর অতিরিক্ত দায়িত্বের সুযোগ নেওয়া।'],
 'Removing the Defender':['Capture or distract the piece guarding an important target.','গুরুত্বপূর্ণ লক্ষ্য পাহারা দেওয়া গুটিকে মারা বা সরানো।'],
 'Zwischenzug':['Insert an unexpected forcing move before the expected recapture.','প্রত্যাশিত পাল্টা-খাওয়ার আগে অপ্রত্যাশিত জোরালো চাল দেওয়া।'],
 'X-Ray Attack':['A slider attacks through a blocking piece toward a more distant target.','মাঝের গুটির ওপার দিয়ে দূরের লক্ষ্যকে লম্বা গুটি আক্রমণ করে।'],
 'Back Rank Mate':['Mate a king trapped behind its own pawns along the back rank.','নিজ প্যাদার আড়ালে পেছনের সারিতে আটকে থাকা রাজাকে mate করা।'],
 'Smothered Mate':['A knight mates a king boxed in by its own pieces.','নিজ গুটিতে আটকে থাকা রাজাকে ঘোড়া দিয়ে mate করা।'],
 'Arabian Mate':['A rook and knight coordinate to mate while the knight controls escape squares.','ঘোড়া পালানোর ঘর নিয়ন্ত্রণ করে, নৌকা-ঘোড়া মিলে mate দেয়।'],
 'Anastasia’s Mate':['A rook/queen mates on a file while a knight blocks the king’s escape.','ঘোড়া রাজার পালানোর ঘর বন্ধ করে, নৌকা/রানি file ধরে mate দেয়।'],
 'Boden’s Mate':['Two bishops create crossing mating lines, often with friendly pieces limiting the king.','দুই উজিরের ছেদকারী আক্রমণে mate হয়; নিজের গুটিও রাজাকে আটকে রাখতে পারে।'],
 'Scholar’s Mate':['A quick queen-and-bishop attack on f7/f2; defend the square and develop safely.','রানি-উজিরের দ্রুত f7/f2 আক্রমণ; ঘরটি রক্ষা করে নিরাপদে গুটি বের করুন।'],
 'Fool’s Mate':['The shortest checkmate pattern exploits weakened king-side pawns: 1.f3 e5 2.g4 Qh4#.','রাজার পাশের দুর্বল প্যাদার সুযোগে দ্রুততম mate: 1.f3 e5 2.g4 Qh4#।'],
 'Swiss System':['Players play a fixed number of rounds against similarly scoring opponents; a loss does not eliminate them.','নির্দিষ্ট রাউন্ডে কাছাকাছি পয়েন্টের খেলোয়াড়েরা খেলে; হারলেও বাদ পড়ে না।'],
 'Round Robin':['Each participant plays every other participant once or twice.','প্রত্যেকে সবার সঙ্গে একবার বা দুইবার খেলে।'],
 'Knockout System':['A player/team is eliminated after losing a match; event rules define any two-game matches.','ম্যাচ হারলে খেলোয়াড়/দল বাদ পড়ে; দুই গেমের শর্ত event rules-এ থাকে।'],
 'Team Match Rules':['Board order, lineup, team scoring and match points are set by the event regulations.','বোর্ডক্রম, lineup, team score ও match point event rules নির্ধারণ করে।'],
 'Tie-Break Rules':['Published criteria rank players tied on points; events must state their order.','সমান পয়েন্টে প্রকাশিত tie-break criteria স্থান নির্ধারণ করে; ক্রম আগে জানাতে হয়।'],
 'Buchholz System':['A common Swiss tie-break based on the total final scores of a player’s opponents.','Swiss tie-break-এ খেলোয়াড়ের প্রতিপক্ষদের চূড়ান্ত পয়েন্ট যোগ করা হয়।'],
 'Sonneborn-Berger System':['A tie-break summing opponents’ final scores weighted by the result scored against each.','প্রতিপক্ষের final score-কে তার বিরুদ্ধে পাওয়া ফল দিয়ে ওজন করে যোগ করা হয়।'],
 'Armageddon Rules':['A playoff game uses unequal times and event-defined draw odds, colours and clock settings.','playoff-এ অসম সময় ও event-নির্ধারিত draw odds, রং ও ঘড়ির সেটিং থাকে।'],
 'Pairing Rules':['Pairings follow the format, score groups, colour balance and published event system.','format, score group, রঙের ভারসাম্য ও event system মেনে pairing হয়।'],
 'Bye Rules':['A bye skips a round; eligibility and any awarded points depend on the event.','bye-তে এক রাউন্ড খেলা হয় না; যোগ্যতা ও পয়েন্ট event rules-এ নির্ভর করে।'],
 'Default Win':['A present player may win if the opponent misses the announced default time.','ঘোষিত default সময়ে প্রতিপক্ষ না এলে উপস্থিত খেলোয়াড় জিততে পারেন।'],
 'Default Loss':['A player may lose by failing to appear or meet event requirements.','না আসা বা event requirement না মানলে খেলোয়াড় default-এ হারতে পারেন.'],
};

function practicalDetail(group:Group,name:string,lang:'en'|'bn') {
 const isEn=lang==='en';
 if (group.en==='Basic Movement Rules') {
  if (name.includes('Knight')) return isEn?'Count two squares in one direction and one at a right angle. The knight is the only piece that can jump over occupied squares.':'একদিকে দুই ঘর, তারপর সমকোণে এক ঘর গুনুন। ঘোড়াই একমাত্র গুটি, যা অন্য গুটির ওপর দিয়ে লাফাতে পারে।';
  if (name.includes('Pawn')) return isEn?'Check which way the pawn moves: it advances straight, captures diagonally, and cannot retreat. The two-square option exists only from its starting square.':'প্যাদা কোনদিকে চলে খেয়াল করুন: সোজা এগোয়, তির্যকভাবে গুটি খায়, পেছায় না। দুই ঘর যাওয়ার সুযোগ শুধু শুরুর ঘরে থাকে।';
  if (name.includes('King')) return isEn?'Before moving, inspect every adjacent square for enemy attacks. A king move that exposes check is illegal even if the destination looks empty.':'রাজা চালার আগে পাশের প্রতিটি ঘরে প্রতিপক্ষের আক্রমণ আছে কি না দেখুন। ঘর খালি হলেও চেকের মধ্যে পড়লে চালটি অবৈধ।';
  if (name.includes('Queen')) return isEn?'Combine rook-like straight movement and bishop-like diagonal movement. The queen cannot change direction midway through one move.':'নৌকার মতো সোজা ও উজিরের মতো কর্ণে চলতে পারে। একটি চালের মাঝখানে দিক বদলাতে পারে না।';
  if (name.includes('Rook')) return isEn?'Choose a rank or file and follow it until the destination or first blocker. A rook cannot jump over a piece.':'একটি সারি বা কলাম ধরে গন্তব্য বা প্রথম বাধা পর্যন্ত যান। নৌকা গুটির ওপর দিয়ে লাফাতে পারে না।';
  if (name.includes('Bishop')||name.includes('Diagonal')) return isEn?'A bishop stays on the same square colour for the whole game. Any occupied square between its start and destination blocks the move.':'উজির পুরো খেলায় একই রঙের ঘরে থাকে। শুরু ও গন্তব্যের মাঝে গুটি থাকলে চালটি আটকে যায়।';
  return isEn?'Trace the move from its start square to its destination and check for blockers and attacks on your king.':'শুরুর ঘর থেকে গন্তব্য পর্যন্ত চালটি অনুসরণ করুন; মাঝখানে বাধা ও নিজের রাজার নিরাপত্তা যাচাই করুন।';
 }
 if (group.en==='Special Chess Rules') return isEn?'Treat the highlighted squares as a reminder to check every condition before moving. Special moves can be legal only at the right moment; an expired opportunity cannot be used later.':'চাল দেওয়ার আগে সব শর্ত যাচাই করার স্মারক হিসেবে রঙিন ঘর দেখুন। বিশেষ চাল নির্দিষ্ট সময়েই বৈধ; সুযোগ শেষ হলে পরে আর নেওয়া যায় না।';
 if (group.en==='Check & Checkmate Rules') return isEn?'When the king is checked, list every legal reply: move the king, capture the attacker, or block a line attack. If none works, it is checkmate; if there is no check, it may be stalemate.':'রাজা চেকে থাকলে সব বৈধ জবাব ভাবুন: রাজা সরানো, আক্রমণকারী মারা, অথবা রেখা-আক্রমণ আটকানো। কোনো জবাব না থাকলে চেকমেট; চেক না থাকলে স্টেলমেট হতে পারে।';
 if (group.en==='Draw Rules') return isEn?'Check whether the draw is claimable or automatic. For a claim, use the correct move-count/position evidence and call the arbiter before continuing.':'ড্র দাবি করতে হয়, নাকি স্বয়ংক্রিয়—তা আগে বুঝুন। দাবি হলে সঠিক চালসংখ্যা/অবস্থানের প্রমাণসহ চাল চালিয়ে যাওয়ার আগে arbiter-কে জানান।';
 if (group.en==='Tournament Rules (FIDE)') return isEn?'In a rated event, stop and ask the arbiter when procedure is unclear. Event regulations can specify default time, device restrictions and penalties in addition to the Laws.':'রেটেড খেলায় পদ্ধতি নিয়ে সন্দেহ হলে থেমে arbiter-কে জিজ্ঞেস করুন। Laws-এর পাশাপাশি event rules-এ default time, ডিভাইস নিষেধাজ্ঞা ও শাস্তি নির্দিষ্ট থাকতে পারে।';
 if (group.en==='Chess Clock Rules') return isEn?'Know the clock setting before the round: base time, increment/delay and any later time period. If the clock appears wrong, stop it and call the arbiter.':'রাউন্ডের আগে ঘড়ির মূল সময়, increment/delay এবং পরের সময়পর্ব জেনে নিন। ঘড়ি ভুল দেখালে থামিয়ে arbiter ডাকুন।';
 if (group.en==='Chess Notation Rules') return isEn?'Record the move so another player can reconstruct it. Include the destination, capture, promotion and check/mate mark when applicable.':'এমনভাবে চাল লিখুন যাতে অন্য কেউ খেলাটি পুনর্গঠন করতে পারে। প্রযোজ্য হলে গন্তব্য, capture, promotion ও check/mate চিহ্ন দিন।';
 if (group.en==='Position & Board Rules') return isEn?'Use coordinates to verify the setup and describe a square: file first, then rank (for example e4). A position record also needs to say whose turn it is.':'বোর্ড সাজাতে ও ঘর বলতে coordinate ব্যবহার করুন: আগে file, পরে rank (যেমন e4)। অবস্থানের নথিতে কার চাল সেটিও দরকার।';
 if (group.en==='Advanced Chess Concepts & Tactical Patterns') return isEn?'Scan forcing moves first—checks, captures and threats—then ask what becomes undefended or overloaded. The arrow is a pattern cue; verify the tactic against the actual position.':'আগে জোরালো চাল—চেক, capture ও হুমকি—খুঁজুন; তারপর কোন গুটি অরক্ষিত বা অতিরিক্ত ব্যস্ত হচ্ছে দেখুন। তীরটি pattern-এর ইঙ্গিত; আসল অবস্থানে কৌশল যাচাই করুন।';
 return isEn?'Read the event regulations before the first round: formats, pairings, scoring and tie-break order are set by the organiser. Do not assume every tournament uses the same procedure.':'প্রথম রাউন্ডের আগে event regulations পড়ুন: format, pairing, score ও tie-break-এর ক্রম আয়োজক ঠিক করেন। সব প্রতিযোগিতায় একই পদ্ধতি ধরে নেবেন না।';
}

type AttackDefenseTips = { en: [string, string]; bn: [string, string] };

const groupAttackDefense: Record<string, AttackDefenseTips> = {
 'Basic Movement Rules': {
  en:['Aim pieces at useful targets from supported squares; check whether the move opens a line or creates a threat.','Before moving, check what the opponent attacks and what your move leaves undefended; never ignore king safety.'],
  bn:['সহায়তাপ্রাপ্ত ঘর থেকে গুরুত্বপূর্ণ লক্ষ্য আক্রমণ করুন; চাল দিলে নতুন লাইন বা হুমকি তৈরি হয় কি না দেখুন।','চাল দেওয়ার আগে প্রতিপক্ষের আক্রমণ ও আপনার কোন গুটি অরক্ষিত হচ্ছে দেখুন; রাজার নিরাপত্তা আগে।'],
 },
 'Special Chess Rules': {
  en:['Use a special move only when it gains safety, time, or a concrete tactical benefit; calculate the opponent’s reply.','Check every condition and right first; do not assume castling, en passant, or promotion is available without verifying the position.'],
  bn:['বিশেষ চাল তখনই নিন যখন নিরাপত্তা, tempo বা নির্দিষ্ট tactical লাভ হয়; প্রতিপক্ষের জবাবও হিসাব করুন।','আগে সব শর্ত ও অধিকার যাচাই করুন; অবস্থান না দেখে castling, en passant বা promotion সম্ভব ধরে নেবেন না।'],
 },
 'Check & Checkmate Rules': {
  en:['Use checks that improve your position or lead to a forcing continuation; a check by itself is not always useful.','When checked, test every legal king move, capture, and block; against double check, only a king move can answer.'],
  bn:['যে check অবস্থান উন্নত করে বা জোরালো ধারায় নিয়ে যায় সেটি দিন; শুধু check হলেই চালটি ভালো হয় না।','চেকে পড়লে রাজার চাল, capture ও block—সব বৈধ জবাব যাচাই করুন; double check-এ শুধু রাজা সরতে পারে।'],
 },
 'Draw Rules': {
  en:['If ahead, avoid unnecessary repetition and keep improving pieces; if worse, seek a defensible draw without allowing a counterattack.','Know whether a draw is claimable or automatic and keep accurate move/position evidence before claiming.'],
  bn:['এগিয়ে থাকলে অকারণ repetition এড়িয়ে গুটি উন্নত করুন; খারাপ অবস্থায় counterattack না খুলে প্রতিরক্ষাযোগ্য ড্র খুঁজুন।','ড্র দাবি করতে হয় নাকি স্বয়ংক্রিয়—জানুন; দাবি করার আগে চাল ও অবস্থানের সঠিক প্রমাণ রাখুন।'],
 },
 'Tournament Rules (FIDE)': {
  en:['Use your time and event format deliberately; make a clear move, complete it correctly, and record it as required.','Protect your result by knowing the event regulations, touch-move procedure, clock rules, and when to call the arbiter.'],
  bn:['সময় ও tournament format বুঝে খেলুন; পরিষ্কার চাল দিন, সঠিকভাবে সম্পন্ন করুন এবং নিয়মমতো লিখুন।','event rules, touch-move, clock procedure ও কখন arbiter ডাকতে হয় জেনে ফল সুরক্ষিত রাখুন।'],
 },
 'Chess Clock Rules': {
  en:['Spend more time on forcing moves and irreversible decisions; use increment to verify the final move rather than moving blindly.','Track both clocks and the time control; in time trouble, prioritize king safety and a legal move over a speculative attack.'],
  bn:['জোরালো চাল ও ফেরানো যায় না এমন সিদ্ধান্তে বেশি সময় দিন; increment-এ অন্ধভাবে না খেলে শেষ চাল যাচাই করুন।','দুই ঘড়ি ও time control খেয়াল রাখুন; সময় কমলে অনুমানভিত্তিক আক্রমণের বদলে বৈধ চাল ও রাজার নিরাপত্তা আগে।'],
 },
 'Chess Notation Rules': {
  en:['Record forcing moves accurately so you can review candidate attacks and missed defenses after the game.','Verify the origin, destination, capture, and check mark; accurate notation helps resolve claims and reconstruct threats.'],
  bn:['জোরালো চাল ঠিকভাবে লিখুন, যাতে খেলার পরে আক্রমণের সুযোগ ও বাদ পড়া প্রতিরক্ষা বিশ্লেষণ করতে পারেন।','শুরুর ঘর, গন্তব্য, capture ও check চিহ্ন যাচাই করুন; সঠিক notation দাবি মেটাতে ও হুমকি বুঝতে সাহায্য করে।'],
 },
 'Position & Board Rules': {
  en:['Use coordinates to trace open files, diagonals, and attacks on the king before choosing a plan.','Confirm board orientation, side to move, and special rights; a wrong position can make a sound defense look illegal.'],
  bn:['পরিকল্পনা বাছার আগে coordinate দিয়ে খোলা file, diagonal ও রাজার ওপর আক্রমণ অনুসরণ করুন।','বোর্ডের দিক, কার চাল এবং বিশেষ অধিকার ঠিক আছে কি না দেখুন; ভুল position-এ সঠিক প্রতিরক্ষাও অবৈধ মনে হতে পারে।'],
 },
 'Advanced Chess Concepts & Tactical Patterns': {
  en:['Look for forcing checks, captures, and threats; identify loose or overloaded defenders, then calculate the opponent’s best reply.','When a tactic appears, name the threat first; defend by moving the target, adding a guard, blocking the line, exchanging the attacker, or creating a stronger counter-threat.'],
  bn:['আগে forcing check, capture ও threat খুঁজুন; অরক্ষিত/অতিরিক্ত ব্যস্ত defender চিহ্নিত করে প্রতিপক্ষের সেরা জবাব হিসাব করুন।','tactic দেখলে আগে হুমকিটি নির্দিষ্ট করুন; লক্ষ্য সরান, defender যোগ করুন, লাইন আটকান, attacker বদলান, বা আরও জোরালো পাল্টা হুমকি দিন।'],
 },
 'Tournament Format Rules': {
  en:['Plan rounds and tie-break goals before play; choose risk according to the score situation, not habit.','Read the published pairing, bye, scoring, and tie-break rules so you know what result you need and can challenge errors promptly.'],
  bn:['খেলার আগে রাউন্ড ও tie-break লক্ষ্য ঠিক করুন; অভ্যাসে নয়, পয়েন্টের অবস্থার ভিত্তিতে ঝুঁকি নিন।','pairing, bye, scoring ও tie-break-এর প্রকাশিত নিয়ম পড়ুন; কী ফল দরকার জানুন এবং ভুল হলে দ্রুত জানান।'],
 },
};

const topicAttackDefense: Record<string, AttackDefenseTips> = {
 'King Movement': {
  en:['Keep the king sheltered in the opening; in the endgame, bring it toward the centre to support pawns and attack weaknesses.','Before every king move, scan all adjacent squares for attacks and avoid opening files toward your own king.'],
  bn:['opening-এ রাজাকে নিরাপদ রাখুন; endgame-এ প্যাদা ও দুর্বল ঘর আক্রমণে রাজাকে কেন্দ্রে আনুন।','রাজার প্রতিটি চালের আগে পাশের ঘরগুলোর আক্রমণ দেখুন এবং নিজের রাজার দিকে file খুলবেন না।'],
 },
 'Queen Movement': {
  en:['Use the queen’s rank, file, and diagonal rays to create supported forks or double attacks; avoid sending her out alone where tempi can be gained against her.','Break a queen line by interposing when legal, attack the queen with tempo, or add a defender to the threatened target; check all eight rays for hidden threats.'],
  bn:['রানির rank, file ও diagonal-এর reach কাজে লাগিয়ে সহায়তাপ্রাপ্ত fork বা double attack তৈরি করুন; tempo দিয়ে রানিকে তাড়া করা যায় এমন unsupported আক্রমণ এড়ান।','বৈধ হলে মাঝে গুটি দিয়ে রানির লাইন আটকান, tempo-সহ রানিকে আক্রমণ করুন, বা লক্ষ্যকে defender দিন; আটটি ray-তেই হুমকি আছে কি না দেখুন।'],
 },
 'Rook Movement': {
  en:['Place rooks on open or semi-open files, connect them, and look for the seventh rank when the position allows.','Guard entry squares on open files and watch back-rank weaknesses; a rook can be trapped if it attacks without an escape route.'],
  bn:['খোলা বা আধা-খোলা file-এ নৌকা রাখুন, দুই নৌকা যুক্ত করুন, সুযোগ থাকলে seventh rank-এ ঢুকুন।','খোলা file-এর প্রবেশঘর ও back-rank দুর্বলতা রক্ষা করুন; পালানোর পথ ছাড়া আক্রমণ করলে নৌকা আটকে যেতে পারে।'],
 },
 'Bishop Movement': {
  en:['Open diagonals with pawn breaks and aim bishops at targets on both wings; a bishop pair is especially useful in open positions.','Block a dangerous diagonal with a piece or pawn when safe, trade an active bishop, and avoid leaving pawns fixed on its colour.'],
  bn:['প্যাদা break দিয়ে diagonal খুলুন এবং দুই পাশে লক্ষ্য রাখুন; খোলা position-এ bishop pair বিশেষ শক্তিশালী।','নিরাপদ হলে গুটি/প্যাদা দিয়ে বিপজ্জনক diagonal আটকান, সক্রিয় bishop বদলান, এবং তার রঙে প্যাদা স্থির করে দুর্বলতা বানাবেন না।'],
 },
 'Knight Movement': {
  en:['Post a knight on a protected outpost near the centre, where it cannot be chased by pawns, and look for forks.','Control its jump squares with pawns or pieces; challenge an outpost before it reaches a strong central square.'],
  bn:['কেন্দ্রের কাছে protected outpost-এ ঘোড়া বসান, যেখানে প্যাদা দিয়ে তাড়ানো যায় না; fork-এর সুযোগ দেখুন।','প্যাদা/গুটি দিয়ে ঘোড়ার jump-square নিয়ন্ত্রণ করুন; শক্ত কেন্দ্রীয় ঘরে বসার আগেই outpost-কে challenge করুন।'],
 },
 'Pawn Movement': {
  en:['Use central pawn advances to gain space and open lines for pieces, but push only when the squares left behind remain covered.','Support pawn chains and target their base; before pushing, check whether you create holes or expose your king.'],
  bn:['কেন্দ্রীয় প্যাদা এগিয়ে space নিন ও গুটির লাইন খুলুন; পেছনের ঘরগুলো রক্ষিত থাকলেই push করুন।','প্যাদা chain-কে support করুন এবং তার গোড়ায় চাপ দিন; push-এর আগে দুর্বল ঘর বা রাজার নিরাপত্তা যাচাই করুন।'],
 },
 'Pawn Capture': {
  en:['Capture when it opens a useful file or wins a target; compare the resulting pawn structure before taking automatically.','After an enemy capture, recapture only after checking for a stronger intermediate check, fork, or line-opening threat.'],
  bn:['capture করলে দরকারি file খুলবে বা লক্ষ্য জিতবে কি না দেখুন; অভ্যাসে না খেয়ে নতুন pawn structure হিসাব করুন।','প্রতিপক্ষ capture করলে সঙ্গে সঙ্গে না খেয়ে intermediate check, fork বা line-opening threat আছে কি না দেখুন।'],
 },
 'Castling': {
  en:['Castle to connect rooks and secure the king, then use the rook on a useful file; choose the side that fits the pawn structure.','Before castling, inspect attacks on the king’s start, crossing, and destination squares; do not castle into an open attacking line.'],
  bn:['রাজাকে নিরাপদ ও নৌকাগুলো যুক্ত করতে castle করুন, তারপর নৌকাকে কার্যকর file-এ নিন; প্যাদার গঠন দেখে পাশ বাছুন।','castling-এর আগে রাজার শুরুর, পার হওয়ার ও গন্তব্য ঘর আক্রান্ত কি না দেখুন; খোলা আক্রমণ-লাইনে castle করবেন না।'],
 },
 'En Passant': {
  en:['Use en passant immediately if it removes a key pawn, opens a file, or creates a passed pawn; the chance expires after one reply.','After a two-square pawn advance, check whether the adjacent pawn can capture en passant before choosing your next move.'],
  bn:['en passant-এ গুরুত্বপূর্ণ প্যাদা সরলে, file খুললে বা passed pawn হলে সঙ্গে সঙ্গে নিন; সুযোগটি এক চালেই শেষ।','দুই ঘর প্যাদা এগোনোর পর পরের চাল দেওয়ার আগে পাশের প্যাদা en passant করতে পারে কি না যাচাই করুন।'],
 },
 'Pawn Promotion': {
  en:['Promote with check or a direct threat when possible; calculate whether a queen, rook, bishop, or knight gives the best result.','Stop a passed pawn early with a blockade or king activity; when you cannot stop promotion, seek perpetual checks or a drawing resource.'],
  bn:['সম্ভব হলে check বা সরাসরি হুমকিসহ promote করুন; queen, rook, bishop না knight—কোনটি ভালো হিসাব করুন।','passed pawn-কে আগে blockade বা king activity দিয়ে থামান; promotion ঠেকানো না গেলে perpetual check বা draw resource খুঁজুন।'],
 },
 'Check': {
  en:['Give a check only when it gains time, improves a piece, or leads to a concrete follow-up; calculate the king’s legal replies.','For each check, list king moves, captures, and blocks; remove the checking piece or leave the line only if the resulting position is safe.'],
  bn:['check দিন যখন tempo মেলে, গুটি উন্নত হয় বা নির্দিষ্ট follow-up থাকে; রাজার বৈধ জবাবগুলো হিসাব করুন।','প্রতিটি check-এ রাজার চাল, capture ও block দেখুন; checking piece সরান বা line থেকে বের হন—তবে পরের অবস্থান নিরাপদ হলে।'],
 },
 'Check Evasion': {
  en:['If you can answer with a forcing counter-check or capture, compare it with a quiet escape before choosing.','In single check, test king escape, capture, and block; against double check, move the king and then reassess every threat.'],
  bn:['forcing counter-check বা capture সম্ভব হলে, শান্তভাবে সরে যাওয়ার সঙ্গে তুলনা করে ভালো জবাব নিন।','single check-এ রাজা সরানো, capture ও block পরীক্ষা করুন; double check-এ রাজা সরিয়ে সব হুমকি আবার দেখুন।'],
 },
 'Checkmate': {
  en:['Coordinate at least two attacking pieces and remove escape squares before sacrificing material; verify every legal defense.','Prevent mating nets by creating luft when safe, keeping defenders near the king, and trading the most dangerous attacker.'],
  bn:['material sacrifice-এর আগে অন্তত দুই গুটি মিলিয়ে attack করুন এবং পালানোর ঘর বন্ধ করুন; সব বৈধ defense হিসাব করুন।','নিরাপদ হলে luft তৈরি করুন, রাজার পাশে defender রাখুন, এবং সবচেয়ে বিপজ্জনক attacker বদলে mating net ঠেকান।'],
 },
 'Pin': {
  en:['Add another attacker to a pinned piece or attack the valuable piece behind it; calculate whether the pin is absolute or only relative.','Challenge the pinning piece, block its line, or move the valuable target; never assume a relative pin makes the pinned piece immobile.'],
  bn:['pinned গুটিতে আরেক attacker যোগ করুন বা পেছনের মূল্যবান লক্ষ্য আক্রমণ করুন; pin absolute নাকি relative যাচাই করুন।','pin করা গুটিকে attack, line block, বা পেছনের লক্ষ্য সরান; relative pin-এ pinned গুটি একেবারে নড়তে পারে না—এমন নয়।'],
 },
 'Fork': {
  en:['Place the forking piece where one move attacks two valuable targets, ideally with check so the opponent cannot save both.','Look for the fork square before moving; escape the check first, move one target, or capture/exchange the forking piece.'],
  bn:['এক চালেই দুই মূল্যবান লক্ষ্য আক্রান্ত হয় এমন ঘরে গুটি বসান; check থাকলে প্রতিপক্ষ দুটোই বাঁচাতে নাও পারে।','চাল দেওয়ার আগে fork-square দেখুন; check হলে আগে জবাব দিন, একটি লক্ষ্য সরান, বা fork করা গুটি মারুন/বদলান।'],
 },
 'Skewer': {
  en:['Line up a high-value piece in front of a second target and use a rook, bishop, or queen to force it away.','Avoid lining valuable pieces on the same slider line; block the line, move the front piece with tempo, or trade the attacker.'],
  bn:['একটি মূল্যবান গুটির পেছনে দ্বিতীয় লক্ষ্য রেখে rook, bishop বা queen দিয়ে সামনের গুটিকে সরতে বাধ্য করুন।','একই slider-line-এ মূল্যবান গুটি রাখবেন না; line block করুন, সামনের গুটি tempo-সহ সরান, বা attacker বদলান।'],
 },
 'Discovered Attack': {
  en:['Move the front piece with a threat of its own while uncovering the rook, bishop, or queen behind it.','Before moving a blocker, check what line will open; defend by moving the target, blocking the revealed line, or attacking the rear piece.'],
  bn:['সামনের গুটিকে নিজস্ব হুমকিসহ সরিয়ে পেছনের rook, bishop বা queen-এর আক্রমণ খুলুন।','blocker সরানোর আগে কোন line খুলবে দেখুন; লক্ষ্য সরান, নতুন line block করুন, বা পেছনের attacker-কে আক্রমণ করুন।'],
 },
 'Double Attack': {
  en:['Create two threats that demand different replies; prefer a check or attack on a high-value piece to gain a tempo.','Name both threats and identify which one is real; move the attacked target, exchange the attacker, or neutralize the forcing threat first.'],
  bn:['দুটি আলাদা জবাব দরকার এমন হুমকি তৈরি করুন; check বা উচ্চমূল্যের গুটিতে আক্রমণ tempo এনে দেয়।','দুটি হুমকি আলাদা করে চিনুন; লক্ষ্য সরান, attacker বদলান, বা আগে জোরালো হুমকিটি নিষ্ক্রিয় করুন।'],
 },
 'Overloading': {
  en:['Add a second threat to a defender with multiple duties, then exploit the target it can no longer protect.','Reduce the defender’s workload: reinforce one target, exchange an attacker, or move a target out of the overloaded line.'],
  bn:['একাধিক দায়িত্বে থাকা defender-এর ওপর দ্বিতীয় হুমকি দিন, তারপর সে যে লক্ষ্য আর বাঁচাতে পারছে না সেটি নিন।','defender-এর কাজ কমান: লক্ষ্যকে সহায়তা দিন, attacker বদলান, বা লক্ষ্যকে overloaded line থেকে সরান।'],
 },
 'Scholar’s Mate': {
  en:['The pattern attacks f7/f2 with queen and bishop; develop pieces and calculate whether the king-side attack is actually supported.','Guard the f-pawn, develop a knight to challenge the queen, and keep the king safe; do not weaken the diagonal with careless pawn moves.'],
  bn:['এই pattern-এ queen ও bishop দিয়ে f7/f2 আক্রমণ হয়; গুটি বের করে দেখুন king-side attack সত্যিই support পায় কি না।','f-pawn রক্ষা করুন, knight বের করে queen-কে challenge করুন, রাজা নিরাপদ রাখুন; অসতর্ক pawn move-এ diagonal দুর্বল করবেন না।'],
 },
 'Fool’s Mate': {
  en:['The mate uses a queen diagonal opened by careless king-side pawn moves; attack only when the diagonal and follow-up are clear.','Do not weaken f-pawn/g-pawn squares without reason; develop while checking the queen’s diagonal toward your king.'],
  bn:['অসতর্ক king-side pawn move-এ খোলা queen diagonal দিয়ে mate হয়; diagonal ও follow-up নিশ্চিত হলেই attack করুন।','কারণ ছাড়া f-pawn/g-pawn দুর্বল করবেন না; গুটি বের করার সময় নিজের রাজার দিকে queen diagonal দেখুন।'],
 },
};

function attackDefenseTips(group:Group,name:string,lang:'en'|'bn') {
 const tips=topicAttackDefense[name]||groupAttackDefense[group.en];
 return lang==='en'?{attack:tips.en[0],defend:tips.en[1]}:{attack:tips.bn[0],defend:tips.bn[1]};
}

function AttackDefensePanel({group,name,lang}:{group:Group;name:string;lang:'en'|'bn'}) {
 const tips=attackDefenseTips(group,name,lang);
 return <div className="mt-3 grid gap-2 sm:grid-cols-2">
  <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3 dark:border-emerald-400/20 dark:bg-emerald-950/20">
   <p className="text-xs font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">{lang==='en'?'Attack idea':'আক্রমণের কৌশল'}</p>
   <p className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-200">{tips.attack}</p>
  </div>
  <div className="rounded-xl border border-blue-200 bg-blue-50/80 p-3 dark:border-blue-400/20 dark:bg-blue-950/20">
   <p className="text-xs font-bold uppercase tracking-wide text-blue-800 dark:text-blue-300">{lang==='en'?'Defend / save':'প্রতিরক্ষা / বাঁচার উপায়'}</p>
   <p className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-200">{tips.defend}</p>
  </div>
 </div>;
}

type MovementOption = { square:number; kind:'move'|'capture'|'double' };
type MovementExample = { from:number; options:MovementOption[] };

function getMovementExample(name:string):MovementExample|undefined {
 const options:MovementOption[]=[];
 const add=(row:number,col:number,kind:MovementOption['kind']='move')=>{
  if(row>=0&&row<8&&col>=0&&col<8)options.push({square:row*8+col,kind});
 };
 let from=35, row=Math.floor(from/8), col=from%8;
 if(name==='King Movement') {
  for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if(dr||dc)add(row+dr,col+dc);
 } else if(name==='Knight Movement') {
  for(const [dr,dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]])add(row+dr,col+dc);
 } else if(['Queen Movement','Rook Movement','Bishop Movement'].includes(name)) {
  const directions=name==='Rook Movement'?[[0,1],[0,-1],[1,0],[-1,0]]:name==='Bishop Movement'?[[-1,-1],[-1,1],[1,-1],[1,1]]:[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
  directions.forEach(([dr,dc])=>{
   let nextRow=row+dr,nextCol=col+dc;
   while(nextRow>=0&&nextRow<8&&nextCol>=0&&nextCol<8){add(nextRow,nextCol);nextRow+=dr;nextCol+=dc;}
  });
 } else if(name==='Pawn Movement') {
  add(row-1,col);
 } else if(name==='Pawn First Move (Two-Square Move)') {
  from=51;row=6;col=3;add(row-1,col);add(row-2,col,'double');
 } else if(name==='Pawn Capture') {
  add(row-1,col-1,'capture');add(row-1,col+1,'capture');
 } else {
  return undefined;
 }
 return {from,options};
}

function squareLabel(square:number) {
 return 'abcdefgh'[square%8]+(8-Math.floor(square/8));
}

function MiniBoard({index,name,lang}:{index:number;name:string;lang:'en'|'bn'}) {
 const boardRef=useRef<SVGSVGElement>(null);
 const [animateMoves,setAnimateMoves]=useState(false);
 useEffect(()=>{
  const board=boardRef.current;
  if(!board||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(typeof IntersectionObserver==='undefined'){setAnimateMoves(true);return;}
  const observer=new IntersectionObserver(([entry])=>setAnimateMoves(entry.isIntersecting),{rootMargin:'120px',threshold:0.1});
  observer.observe(board);
  return ()=>observer.disconnect();
 },[]);
 const examples:Record<string,[number,number]>={
  'King Movement':[28,20],'King Cannot Move Into Check':[60,61],'Queen Movement':[35,7],'Rook Movement':[56,0],'Bishop Movement':[58,37],'Knight Movement':[57,42],'Pawn Movement':[52,44],'Pawn First Move (Two-Square Move)':[52,36],'Pawn Capture':[36,27],
  'Diagonal Movement':[58,37],'Legal Move':[57,42],'Illegal Move':[60,44],'Occupied Square Rule':[56,0],'Piece Capture Rule':[36,27],'Own Piece Blocking Rule':[56,48],'King Safety Rule':[60,61],
  'Castling':[60,62],'Kingside Castling':[60,62],'Queenside Castling':[60,58],'En Passant':[28,19],'Pawn Promotion':[8,0],'Queen Promotion':[8,0],'Rook Promotion':[8,0],'Bishop Promotion':[8,0],'Knight Promotion':[8,0],'Underpromotion':[8,0],'Double Pawn Advance':[52,36],'Castling Rights':[60,62],'En Passant Target Rule':[52,36],
  'Check':[60,4],'Double Check':[60,4],'Checkmate':[13,6],'Check Evasion':[60,61],'Discovered Check':[52,37],'Double Discovered Check':[23,13],'Perpetual Check':[27,7],'Illegal King Move':[60,61],'Adjacent Kings Rule':[28,20],
  'Touch-Move Rule':[57,42],'Illegal Move Penalty':[60,44],'Clock Pressing Rule':[52,36],'Recording Moves Rule':[52,36],
  'White Moves First':[52,36],'Algebraic Notation (SAN)':[52,36],'Figurine Algebraic Notation (FAN)':[52,36],'Long Algebraic Notation (LAN)':[52,36],'Coordinate Notation (UCI)':[52,36],'Check Symbol (+)':[60,4],'Checkmate Symbol (#)':[13,6],'Capture Symbol (x)':[36,27],'Castling Notation (O-O)':[60,62],'Queenside Castling Notation (O-O-O)':[60,58],'Promotion Notation (=Q)':[8,0],
  'Pin':[34,6],'Absolute Pin':[34,6],'Relative Pin':[34,6],'Fork':[42,27],'Royal Fork':[42,27],'Skewer':[56,0],'Discovered Attack':[52,37],'Double Attack':[42,27],'Deflection':[27,36],'Decoy':[27,36],'Interference':[57,42],'Clearance':[52,37],'Overloading':[27,36],'Removing the Defender':[27,36],'Zwischenzug':[35,39],'X-Ray Attack':[56,0],
  'Back Rank Mate':[4,60],'Smothered Mate':[21,6],'Arabian Mate':[15,7],"Anastasia’s Mate":[63,7],"Boden’s Mate":[34,6],"Scholar’s Mate":[59,31],"Fool’s Mate":[3,39],
 };
 const route=examples[name], movementExample=getMovementExample(name);
 const hasMoveArrow=Boolean(route)||Boolean(movementExample);
 const [routeFrom,routeTo]=route ?? [0,0];
 const from=movementExample?.from??routeFrom, to=movementExample?.options[0]?.square??routeTo;
 const invalidMove=['Illegal Move','Illegal Move Penalty','Illegal King Move','King Cannot Move Into Check','King Safety Rule','Adjacent Kings Rule'].includes(name);
 const ax=(from%8)*12.5+6.25, ay=Math.floor(from/8)*12.5+6.25, bx=(to%8)*12.5+6.25, by=Math.floor(to/8)*12.5+6.25;
 const files='abcdefgh', fromSquare=files[from%8]+(8-Math.floor(from/8)), toSquare=files[to%8]+(8-Math.floor(to/8));
 const knightPath=Math.abs(bx-ax)>Math.abs(by-ay)?`${ax},${ay} ${bx},${ay} ${bx},${by}`:`${ax},${ay} ${ax},${by} ${bx},${by}`;
 const knightMidX=Math.abs(bx-ax)>Math.abs(by-ay)?bx:ax, knightMidY=Math.abs(bx-ax)>Math.abs(by-ay)?ay:by;
 const kingMoves=['King Movement','King Cannot Move Into Check','King Safety Rule','Illegal Move','Illegal Move Penalty','Illegal King Move','Adjacent Kings Rule','Check Evasion'];
 const queenMoves=['Queen Movement','Queen Promotion','Deflection','Decoy','Overloading','Removing the Defender','Zwischenzug','Perpetual Check','Checkmate','Checkmate Symbol (#)'];
 const rookMoves=['Rook Movement','Rook Promotion','Occupied Square Rule','Own Piece Blocking Rule','Check','Double Check','Check Symbol (+)','Skewer','X-Ray Attack','Back Rank Mate','Arabian Mate','Anastasia’s Mate'];
 const bishopMoves=['Bishop Movement','Bishop Promotion','Diagonal Movement','Pin','Absolute Pin','Relative Pin','Boden’s Mate'];
 const knightMoves=['Knight Movement','Knight Promotion','Legal Move','Touch-Move Rule','Discovered Attack','Discovered Check','Double Discovered Check','Fork','Royal Fork','Double Attack','Interference','Clearance','Smothered Mate'];
 const pawnMoves=['Pawn Movement','Pawn First Move (Two-Square Move)','Pawn Capture','Pawn Promotion','Underpromotion','Double Pawn Advance','En Passant','En Passant Target Rule','Piece Capture Rule','Capture Symbol (x)','White Moves First','Clock Pressing Rule','Recording Moves Rule','Algebraic Notation (SAN)','Figurine Algebraic Notation (FAN)','Long Algebraic Notation (LAN)','Coordinate Notation (UCI)','Promotion Notation (=Q)'];
 let pieceGlyph=kingMoves.includes(name)?'♔':queenMoves.includes(name)?'♕':rookMoves.includes(name)?'♖':bishopMoves.includes(name)?'♗':knightMoves.includes(name)?'♘':pawnMoves.includes(name)?'♙':'';
 if(name==='Back Rank Mate') pieceGlyph='♜';
 if(name==='Fool’s Mate') pieceGlyph='♛';
 if(name.includes('Promotion')||name==='Underpromotion')pieceGlyph='♙';
 const movementOptions=movementExample?.options??[];
 const movementSquares=movementOptions.map(option=>option.square);
 const pieceMotionSquares=[from,...movementSquares.flatMap(square=>[square,square,from])];
 const pieceMotionKeyTimes=[0];
 movementSquares.forEach((_,moveIndex)=>{
  const start=moveIndex/movementSquares.length, end=(moveIndex+1)/movementSquares.length;
  pieceMotionKeyTimes.push(start+(end-start)*0.38,start+(end-start)*0.62,end);
 });
 const squareX=(square:number)=>(square%8)*12.5+6.25, squareY=(square:number)=>Math.floor(square/8)*12.5+6.25;
 const movementPath=(square:number)=>{
  const targetX=squareX(square),targetY=squareY(square);
  return Math.abs(targetX-ax)>Math.abs(targetY-ay)?`${ax},${ay} ${targetX},${ay} ${targetX},${targetY}`:`${ax},${ay} ${ax},${targetY} ${targetX},${targetY}`;
 };
 const pieceXValues=movementSquares.length?pieceMotionSquares.map(squareX).join(';'):pieceGlyph==='♘'?`${ax};${knightMidX};${bx};${bx};${ax}`:`${ax};${bx};${bx};${ax}`;
 const pieceYValues=movementSquares.length?pieceMotionSquares.map(square=>squareY(square)+3).join(';'):pieceGlyph==='♘'?`${ay+3};${knightMidY+3};${by+3};${by+3};${ay+3}`:`${ay+3};${by+3};${by+3};${ay+3}`;
 const pieceKeyTimes=movementSquares.length?pieceMotionKeyTimes.join(';'):pieceGlyph==='♘'?'0;0.18;0.38;0.62;1':'0;0.42;0.68;1';
 const pieceMotionDuration=movementSquares.length>1?`${Math.max(3,movementSquares.length*0.75)}s`:'3.2s';
 const movementDestinationMarkers=movementOptions.map(option=>{
  const destinationPath=pieceGlyph==='♘'?<polyline points={movementPath(option.square)} fill="none" stroke="#9333ea" strokeWidth="1.5" markerEnd={'url(#move'+index+')'} strokeDasharray="3 2"/>:<line x1={ax} y1={ay} x2={squareX(option.square)} y2={squareY(option.square)} stroke="#9333ea" strokeWidth="1.5" markerEnd={'url(#move'+index+')'} strokeDasharray="3 2"/>;
  const fill=option.kind==='capture'?'#fca5a5':option.kind==='double'?'#93c5fd':'#86efac';
  return <g key={`move-option-${option.square}`}><rect x={(option.square%8)*12.5} y={Math.floor(option.square/8)*12.5} width="12.5" height="12.5" fill={fill} opacity=".65"/>{destinationPath}</g>;
 });
 const fallbackMovePath=pieceGlyph==='♘'?<polyline points={knightPath} fill="none" stroke={invalidMove?'#dc2626':'#9333ea'} strokeWidth="2" markerEnd={'url(#move'+index+')'} strokeDasharray="4 2">{animateMoves&&<animate attributeName="stroke-dashoffset" from="12" to="0" dur="2.4s" repeatCount="indefinite"/>}</polyline>:<line x1={ax} y1={ay} x2={bx} y2={by} stroke={invalidMove?'#dc2626':'#9333ea'} strokeWidth="2" markerEnd={'url(#move'+index+')'} strokeDasharray="4 2">{animateMoves&&<animate attributeName="stroke-dashoffset" from="12" to="0" dur="2.4s" repeatCount="indefinite"/>}</line>;
 const fallbackMoveIndicator=<>{!movementOptions.length&&hasMoveArrow&&<rect x={(to%8)*12.5} y={Math.floor(to/8)*12.5} width="12.5" height="12.5" fill={invalidMove?'#fca5a5':'#86efac'} opacity=".75"/>}{!movementOptions.length&&hasMoveArrow&&fallbackMovePath}</>;
 const attackTopics=['Check','Double Check','Checkmate','Check Symbol (+)','Checkmate Symbol (#)','Pin','Absolute Pin','Relative Pin','Skewer','X-Ray Attack','Discovered Check','Back Rank Mate','Smothered Mate','Arabian Mate','Anastasia’s Mate','Boden’s Mate','Perpetual Check'];
 const isAttack=attackTopics.includes(name);
 const initialSetup=['Starting Position','Board Orientation','Piece Placement','Position Legality','FEN Position Format'].includes(name);
 const whiteBack=['♖','♘','♗','♕','♔','♗','♘','♖'], blackBack=['♜','♞','♝','♛','♚','♝','♞','♜'];
 return <div className="w-full max-w-[336px] shrink-0 sm:w-[336px]">
 <svg ref={boardRef} viewBox="0 0 100 100" className="mx-auto aspect-square w-full rounded-xl border-2 border-slate-300 shadow-md" role="img" aria-label={movementExample?'Chess board showing a piece and all example destinations':'Animated illustrative chess board move'}>
  <defs><marker id={'move'+index} markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5z" fill={invalidMove?'#dc2626':'#9333ea'}/></marker></defs>
  {Array.from({length:64},(_,i)=><rect key={i} x={(i%8)*12.5} y={Math.floor(i/8)*12.5} width="12.5" height="12.5" fill={(Math.floor(i/8)+i%8)%2?'#f8fafc':'#64748b'}/>)}
  {initialSetup&&Array.from({length:8},(_,i)=><g key={'setup'+i}><text x={i*12.5+6.25} y="9.25" fontSize="7" textAnchor="middle">{blackBack[i]}</text><text x={i*12.5+6.25} y="21.75" fontSize="7" textAnchor="middle">♟</text><text x={i*12.5+6.25} y="84.25" fontSize="7" textAnchor="middle">♙</text><text x={i*12.5+6.25} y="96.75" fontSize="7" textAnchor="middle">{whiteBack[i]}</text></g>)}
  {hasMoveArrow&&<rect x={(from%8)*12.5} y={Math.floor(from/8)*12.5} width="12.5" height="12.5" fill="#facc15" opacity=".6"/>}{movementDestinationMarkers}{fallbackMoveIndicator}
  {pieceGlyph&&<text x={ax} y={ay+3} fontSize="7" textAnchor="middle">{pieceGlyph}{animateMoves&&<><animate attributeName="x" values={pieceXValues} keyTimes={pieceKeyTimes} dur={pieceMotionDuration} repeatCount="indefinite"/><animate attributeName="y" values={pieceYValues} keyTimes={pieceKeyTimes} dur={pieceMotionDuration} repeatCount="indefinite"/></>}</text>}
  {(name==='Check'||name==='Double Check'||name==='Checkmate'||name==='Checkmate Symbol (#)'||name==='Check Symbol (+)'||name==='Discovered Check'||name==='Smothered Mate'||name==='Back Rank Mate'||name==='Arabian Mate'||name==='Anastasia’s Mate'||name==='Boden’s Mate'||name==='Adjacent Kings Rule')&&<text x={bx} y={by+3} fontSize="7" textAnchor="middle">{name==='Back Rank Mate'||name==='Anastasia’s Mate'?'♔':'♚'}</text>}
  {(name==='Piece Capture Rule'||name==='Occupied Square Rule'||name==='Deflection'||name==='Decoy'||name==='Overloading'||name==='Removing the Defender')&&<text x={bx} y={by+3} fontSize="7" textAnchor="middle">♟</text>}
  {name==='Pawn Capture'&&movementOptions.map(option=><text key={`pawn-target-${option.square}`} x={squareX(option.square)} y={squareY(option.square)+3} fontSize="7" textAnchor="middle">♟</text>)}
  {name==='Own Piece Blocking Rule'&&<text x="6.25" y="71.75" fontSize="7" textAnchor="middle">♙</text>}
  {name==='En Passant'&&<text x="43.75" y="46.75" fontSize="7" textAnchor="middle">♟</text>}
  {(name==='En Passant Target Rule'||name==='Double Pawn Advance')&&<><circle cx="56.25" cy="68.75" r="3.2" fill="#2563eb" opacity=".8"/><text x="56.25" y="65" fontSize="4" textAnchor="middle" fill="#1d4ed8">EP</text></>}
  {(name.includes('Promotion')||name==='Underpromotion')&&<text x={bx} y={by+3} fontSize="7" textAnchor="middle">{name==='Knight Promotion'||name==='Underpromotion'?'♘':name==='Rook Promotion'?'♖':name==='Bishop Promotion'?'♗':'♕'}</text>}
  {(name==='Pin'||name==='Absolute Pin'||name==='Relative Pin')&&<><text x={((34%8)*12.5)+6.25} y={Math.floor(34/8)*12.5+9.25} fontSize="7" textAnchor="middle">♗</text><text x={((20%8)*12.5)+6.25} y={Math.floor(20/8)*12.5+9.25} fontSize="7" textAnchor="middle">♟</text><text x={((6%8)*12.5)+6.25} y={Math.floor(6/8)*12.5+9.25} fontSize="7" textAnchor="middle">{name==='Relative Pin'?'♛':'♚'}</text></>}
  {(name==='Fork'||name==='Royal Fork'||name==='Double Attack')&&<><rect x="50" y="12.5" width="12.5" height="12.5" fill="#86efac" opacity=".55"/><rect x="62.5" y="25" width="12.5" height="12.5" fill="#86efac" opacity=".55"/><text x={((12%8)*12.5)+6.25} y={Math.floor(12/8)*12.5+9.25} fontSize="7" textAnchor="middle">{name==='Royal Fork'?'♚':'♟'}</text><text x={((21%8)*12.5)+6.25} y={Math.floor(21/8)*12.5+9.25} fontSize="7" textAnchor="middle">♜</text></>}
  {(name==='Skewer'||name==='X-Ray Attack')&&<><text x={((8%8)*12.5)+6.25} y={Math.floor(8/8)*12.5+9.25} fontSize="7" textAnchor="middle">♛</text><text x={((0%8)*12.5)+6.25} y={Math.floor(0/8)*12.5+9.25} fontSize="7" textAnchor="middle">♚</text></>}
  {['Kingside Castling','Castling','Castling Rights','Castling Notation (O-O)'].includes(name)&&<><line x1={93.75} y1={93.75} x2={68.75} y2={93.75} stroke="#2563eb" strokeWidth="1.5" markerEnd={'url(#move'+index+')'}/><text x="93.75" y="96.75" fontSize="7" textAnchor="middle">♖</text><text x="68.75" y="96.75" fontSize="7" textAnchor="middle">♖</text></>}
  {['Queenside Castling','Queenside Castling Notation (O-O-O)'].includes(name)&&<><line x1={6.25} y1={93.75} x2={43.75} y2={93.75} stroke="#2563eb" strokeWidth="1.5" markerEnd={'url(#move'+index+')'}/><text x="6.25" y="96.75" fontSize="7" textAnchor="middle">♖</text><text x="43.75" y="96.75" fontSize="7" textAnchor="middle">♖</text></>}
  {(name==='Illegal King Move'||name==='King Cannot Move Into Check'||name==='King Safety Rule')&&<><text x="68.75" y="9.25" fontSize="7" textAnchor="middle">♜</text><line x1="68.75" y1="6.25" x2="68.75" y2="93.75" stroke="#dc2626" strokeWidth="1" strokeDasharray="2 2"/></>}
  {name==='Check Evasion'&&<><line x1="56.25" y1="6.25" x2="56.25" y2="93.75" stroke="#dc2626" strokeWidth="1" strokeDasharray="2 2"/><text x="56.25" y="9.25" fontSize="7" textAnchor="middle">♜</text></>}
  {name==='Discovered Check'&&<><line x1="56.25" y1="93.75" x2="56.25" y2="6.25" stroke="#2563eb" strokeWidth="1.4" strokeDasharray="2 2"/><text x="56.25" y="96.75" fontSize="7" textAnchor="middle">♖</text><text x="56.25" y="9.25" fontSize="7" textAnchor="middle">♚</text></>}
  {name==='Discovered Attack'&&<><line x1="56.25" y1="93.75" x2="56.25" y2="6.25" stroke="#2563eb" strokeWidth="1.4" strokeDasharray="2 2"/><text x="56.25" y="96.75" fontSize="7" textAnchor="middle">♖</text><text x="56.25" y="9.25" fontSize="7" textAnchor="middle">♛</text></>}
  {name==='Double Check'&&<><line x1="18.75" y1="43.75" x2="56.25" y2="6.25" stroke="#dc2626" strokeWidth="1.2" strokeDasharray="2 2"/><text x="18.75" y="46.75" fontSize="7" textAnchor="middle">♝</text></>}
  {name==='Double Discovered Check'&&<><line x1="93.75" y1="93.75" x2="93.75" y2="6.25" stroke="#2563eb" strokeWidth="1.2" strokeDasharray="2 2"/><polyline points="68.75,18.75 93.75,18.75 93.75,6.25" fill="none" stroke="#dc2626" strokeWidth="1.2" strokeDasharray="2 2" markerEnd={'url(#move'+index+')'}/><text x="93.75" y="96.75" fontSize="7" textAnchor="middle">♖</text><text x="93.75" y="9.25" fontSize="7" textAnchor="middle">♚</text><text x="68.75" y="21.75" fontSize="7" textAnchor="middle">♘</text></>}
  {name==='Boden’s Mate'&&<><line x1="93.75" y1="18.75" x2="81.25" y2="6.25" stroke="#2563eb" strokeWidth="1" strokeDasharray="2 2"/><text x="93.75" y="21.75" fontSize="7" textAnchor="middle">♗</text></>}
  {name==='Scholar’s Mate'&&<><rect x="68.75" y="18.75" width="12.5" height="12.5" fill="#86efac" opacity=".7"/><line x1="93.75" y1="43.75" x2="68.75" y2="18.75" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="2 2"/><text x="68.75" y="28" fontSize="7" textAnchor="middle">♟</text></>}
  {name==='Fool’s Mate'&&<><text x="93.75" y="59.25" fontSize="7" textAnchor="middle">♛</text><text x="56.25" y="96.75" fontSize="7" textAnchor="middle">♔</text><line x1="93.75" y1="56.25" x2="56.25" y2="93.75" stroke="#dc2626" strokeWidth="1.2" strokeDasharray="2 2"/></>}
  {name==='Perpetual Check'&&<line x1={bx} y1={by} x2={ax} y2={ay} stroke="#2563eb" strokeWidth="1" strokeDasharray="2 2" markerEnd={'url(#move'+index+')'}/>}
 </svg>
 {movementExample?<div className="mt-2 rounded-md bg-amber-100 px-2 py-1 text-center text-sm font-bold text-amber-900">{lang==='en'?`Start · ${fromSquare} → ${movementOptions.length} possible squares`:`শুরু · ${fromSquare} → ${movementOptions.length}টি সম্ভাব্য ঘর`}</div>:hasMoveArrow?<div className="mt-2 flex items-center justify-center gap-2 text-sm font-bold"><span className="rounded-md bg-amber-100 px-2 py-1 text-amber-900">{lang==='en'?(isAttack?'Attacker':'Start'):(isAttack?'আক্রমণকারী':'শুরু')} · {fromSquare}</span><span className={invalidMove?'text-red-600':'text-purple-700 dark:text-purple-300'}>➜</span><span className={'rounded-md px-2 py-1 '+(invalidMove?'bg-red-100 text-red-900':'bg-green-100 text-green-900')}>{lang==='en'?(invalidMove?'Illegal target':isAttack?'Attacked square':'Destination'):(invalidMove?'অবৈধ গন্তব্য':isAttack?'আক্রমণের ঘর':'গন্তব্য')} · {toSquare}</span></div>:<p className="mt-2 text-center text-sm font-medium text-slate-600 dark:text-slate-300">{lang==='en'?'No single move illustrates this topic':'এই বিষয়টি এক চাল দিয়ে বোঝানো যায় না'}</p>}
 {movementExample&&<p className="mt-1 text-center text-xs leading-5 text-slate-600 dark:text-slate-300">{lang==='en'?'Squares: ':'সম্ভাব্য ঘর: '}{movementOptions.map(option=>squareLabel(option.square)).join(', ')}</p>}
 <p className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">{movementExample?(lang==='en'?'Yellow = piece · Green = move · Red = capture · Blue = two-square pawn move':'হলুদ = গুটি · সবুজ = চাল · লাল = capture · নীল = প্যাদার দুই ঘর চাল'):lang==='en'?'Green = move destination/attacked square · Red = illegal move':'সবুজ = চালের গন্তব্য/আক্রমণের ঘর · লাল = অবৈধ চাল'}</p>
 {movementExample&&<p className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">{lang==='en'?'Empty-board movement example; blockers, occupied squares, and king safety affect legal moves.':'ফাঁকা বোর্ডের চলার উদাহরণ; বাধা, দখল করা ঘর ও রাজার নিরাপত্তায় বৈধ চাল বদলায়।'}</p>}
 </div>;
}

export default function ChessRules() {
 const [lang,setLang]=useState<'en'|'bn'>('en'); const [query,setQuery]=useState('');
 const [category,setCategory]=useState(''); let n=0;
 const filtered=useMemo(()=>groups.map(g=>({...g,names:g.names.filter(name=>!query||name.toLowerCase().includes(query.toLowerCase()))})).filter(g=>g.names.length),[query]);
 const total=groups.reduce((sum,g)=>sum+g.names.length,0);
 return <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-blue-50 text-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 dark:text-white"><Header/><main className="mx-auto max-w-6xl px-4 pb-16 pt-28 sm:px-6">
  <a href="/#practice" className="mb-5 inline-flex items-center gap-2 text-sm text-purple-700 hover:underline dark:text-purple-300"><ArrowLeft className="h-4 w-4"/>{lang==='en'?'Back to Practice Zone':'প্র্যাকটিস জোনে ফিরুন'}</a>
  <header className="rounded-3xl bg-gradient-to-r from-purple-700 via-indigo-700 to-blue-700 p-6 text-white shadow-xl sm:p-10"><div className="flex flex-wrap items-start justify-between gap-5"><div><p className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-purple-200"><BookOpen className="h-4 w-4"/>Chess Practice Zone</p><h1 className="text-3xl font-bold sm:text-5xl">{lang==='en'?'Complete Chess Rules List':'দাবার সম্পূর্ণ নিয়মাবলি'}</h1><p className="mt-3 max-w-3xl text-purple-100">{lang==='en'?'135 topics in English and Bangla, with animated boards and practical attack/defense plans.':'১৩৫টি বিষয় English ও বাংলায়, অ্যানিমেটেড বোর্ড এবং আক্রমণ-প্রতিরক্ষার ব্যবহারিক পরামর্শসহ।'}</p></div><button onClick={()=>setLang(lang==='en'?'bn':'en')} className="rounded-xl border border-white/40 bg-white/15 px-4 py-2 font-semibold hover:bg-white/25">{lang==='en'?'বাংলা দেখুন':'View English'}</button></div><p className="mt-4 text-xs text-purple-100">{lang==='en'?'Movement examples highlight and animate every destination for that piece from a sample square. Other arrows illustrate only a sample move or attack; legal moves still depend on the position.':'প্রতিটি গুটির চলার উদাহরণে একটি শুরুর ঘর থেকে সব সম্ভাব্য গন্তব্য দেখানো ও অ্যানিমেট করা হয়েছে। অন্য তীরগুলো নমুনা চাল/আক্রমণ; বৈধ চাল অবস্থানের ওপর নির্ভরশীল।'}</p></header>
  <div className="sticky top-[76px] z-30 my-6 flex flex-wrap gap-3 rounded-2xl border border-purple-100 bg-white/95 p-3 shadow-lg backdrop-blur dark:border-white/10 dark:bg-slate-900/95"><label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 dark:border-slate-700"><Search className="h-4 w-4 text-purple-500"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={lang==='en'?'Search a topic':'বিষয় খুঁজুন'} className="w-full bg-transparent py-2 text-sm outline-none"/></label><select value={category} onChange={e=>setCategory(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"><option value="">{lang==='en'?'All categories':'সব বিভাগ'}</option>{groups.map(g=><option key={g.en} value={g.en}>{lang==='en'?g.en:g.bn}</option>)}</select></div>
  <div className="space-y-5">{filtered.filter(g=>!category||g.en===category).map(g=><section key={g.en} className="overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900/80"><h2 className="bg-purple-50 px-5 py-4 text-xl font-bold text-purple-950 dark:bg-purple-950/50 dark:text-purple-100">{lang==='en'?g.en:g.bn}<span className="ml-2 text-sm font-normal text-purple-600 dark:text-purple-300">{g.names.length}</span></h2><p className="px-5 pb-3 pt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">{lang==='en'?g.explainer:g.explainerBn}</p><div className="divide-y divide-slate-100 dark:divide-white/10">{g.names.map(name=>{const i=n++;const text=notes[name];return <article key={name} className="flex flex-col items-center gap-5 p-5 sm:flex-row sm:gap-7 sm:p-6"><MiniBoard index={i} name={name} lang={lang}/><div className="w-full flex-1 sm:py-3"><h3 className="text-xl font-bold">{i+1}. {name}</h3><p className="mt-2 text-base leading-7 text-slate-600 dark:text-slate-300">{text?(lang==='en'?text[0]:text[1]):(lang==='en'?g.explainer:g.explainerBn)}</p><div className="mt-3 rounded-xl border border-purple-100 bg-purple-50/80 p-3 dark:border-purple-400/20 dark:bg-purple-950/30"><p className="text-xs font-bold uppercase tracking-wide text-purple-700 dark:text-purple-300">{lang==='en'?'How to understand/apply it':'কীভাবে বুঝবেন ও প্রয়োগ করবেন'}</p><p className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-200">{practicalDetail(g,name,lang)}</p></div><AttackDefensePanel group={g} name={name} lang={lang}/></div></article>})}</div></section>)}</div>
  <footer className="mt-8 rounded-2xl border border-blue-200 bg-blue-50 p-5 text-sm leading-6 text-slate-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-slate-300"><strong>{lang==='en'?'Primary sources:':'প্রধান তথ্যসূত্র:'}</strong> {lang==='en'?'FIDE Laws of Chess (piece movement, attacks, and game procedure) and Lichess Practice (tactical motifs). Event regulations may add details; tactical patterns and tournament formats are concepts, not all separate FIDE laws.':'FIDE Laws of Chess (গুটির চাল, আক্রমণ ও খেলার নিয়ম) এবং Lichess Practice (tactical motif)। প্রতিযোগিতার regulations-এ অতিরিক্ত শর্ত থাকতে পারে; tactical pattern ও tournament format সবগুলো আলাদা FIDE আইন নয়।'} <a href="https://handbook.fide.com/chapter/e012023" target="_blank" rel="noreferrer" className="font-semibold text-blue-700 underline dark:text-blue-300">FIDE Handbook – Laws of Chess</a><span className="mx-2">·</span><a href="https://lichess.org/practice" target="_blank" rel="noreferrer" className="font-semibold text-blue-700 underline dark:text-blue-300">Lichess Practice</a><span className="ml-2">· {total} topics</span></footer>
 </main></div>;
}
