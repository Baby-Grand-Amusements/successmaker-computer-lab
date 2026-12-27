// These are book discussions, not transcriptions of books or publisher quizzes.
// Heritage Elementary, May 2004: quiz number, book level and points.
// Renaissance's national 2007 third grade list: rank. See docs/research.md.
function schoolBook(rank,id,title,author,level,points,card,questions){
 return {kind:0,rank,id,title,author,level,points,pages:[card],questions};
}
const schoolShelf=[
 schoolBook(1,19,"Charlotte's Web","E. B. White","4.5",5,
  "A girl saves the runt of a litter. Later, a barn spider finds a second way to save the pig. Think about who notices her words and what the pig does for his friend in return.",[
  ["Why does Fern get up early at first?","To bottle-feed a pig","To watch a fair","To visit a school","To deliver eggs"],
  ["Where does Wilbur meet Charlotte?","In the barn","On a school bus","At the fair","In the kitchen"],
  ["What makes people think Wilbur is special?","Words woven into a web","A trick with a ball","A prize for speed","His ability to read"],
  ["How does Templeton help with the writing?","He brings scraps of printed words","He teaches spelling","He paints a sign","He spins a new web"],
  ["What does Wilbur bring home from the fair to protect?","An egg sac","A nest of ducklings","A lamb","A prize pumpkin"]
 ]),
 schoolBook(2,5463,"Cloudy with a Chance of Meatballs","Judi Barrett","3.6",.5,
  "Grandpa tells a tall tale about a town where meals fall from the sky. At first the weather saves everyone a trip to the store. Imagine what happens when the servings keep getting bigger.",[
  ["Who tells the story of the town?","Grandpa","A sailor","The mayor","A teacher"],
  ["What is the town called?","Chewandswallow","Biteville","Pancake Falls","Lunch Landing"],
  ["What do people catch outside at mealtimes?","Falling food","Rainwater","Paper bags","Snowflakes"],
  ["Why does the weather become a problem?","The food gets dangerously large","It stops raining forever","Only drinks fall","Every meal is frozen"],
  ["What do the townspeople use to sail away?","Rafts made of bread","A train","Soup bowls","A fishing ship"]
 ]),
 schoolBook(3,928,"Officer Buckle and Gloria","Peggy Rathmann","3.4",.5,
  "A police officer gives school safety talks. The seats used to be full of sleepy children. Then his dog joins him. Watch the pictures for clues about what the officer cannot see.",[
  ["What does the officer teach at school?","Safety tips","Arithmetic","Music","Animal care"],
  ["What kind of animal is Gloria?","A dog","A cat","A horse","A parrot"],
  ["What is happening behind the speaker?","Gloria acts out the tips","Children are leaving","Someone is painting","A teacher is reading"],
  ["How does the officer discover what Gloria does?","He watches a TV broadcast","He looks in a mirror","He reads a newspaper","He sees a photo at home"],
  ["Why are the talks best with both partners?","The tips and actions work together","They finish twice as fast","There are more seats","They get to skip school"]
 ]),
 schoolBook(5,11645,"Dogzilla","Dav Pilkey","4.2",.5,
  "A cook-off attracts an enormous visitor to a city of mice. Read for the way familiar pet behavior turns into a disaster. Which everyday chore would be terrifying to this particular visitor?",[
  ["Who lives in Mousopolis?","Mice","Cats","Rabbits","People"],
  ["Which event draws the giant visitor?","A barbecue cook-off","A parade","A ball game","A concert"],
  ["What kind of creature is the giant?","A dog","A lizard","A bird","A beetle"],
  ["How do the defenders finally drive the visitor away?","They give her a bath","They play a song","They dig a tunnel","They build a fence"],
  ["What makes the ending a new problem?","Puppies appear","A river freezes","The cheese runs out","A plane lands"]
 ]),
 schoolBook(6,5499,"Where the Wild Things Are","Maurice Sendak","2.9",.5,
  "A boy sent to his room makes a long journey to a place where he can be as noisy as he likes. Look at how the bedroom changes and what finally draws him home.",[
  ["What is Max wearing at the start?","A wolf suit","A crown","A raincoat","A space suit"],
  ["What grows in his room?","A forest","Corn","A tower","A hedge maze"],
  ["How does he cross the ocean?","By boat","On a whale","In a plane","On a bridge"],
  ["What do the wild things make him?","Their king","Their cook","A sailor","A guard"],
  ["What does he find waiting back home?","His warm supper","A new bicycle","A letter","A pet wolf"]
 ]),
 schoolBook(7,5234,"Miss Nelson Is Missing!","Harry Allard","2.6",.5,
  "A rowdy class gets a very strict substitute. Suddenly the children miss their regular teacher. The pictures near the end offer a clue to the mystery that the children never quite solve.",[
  ["What is the class like at the beginning?","Rude and noisy","Quiet and studious","Nervous about a test","Excited for vacation"],
  ["Who takes over the class?","Miss Viola Swamp","A police officer","The principal","A parent"],
  ["What does the substitute give the children?","Lots of homework","Extra recess","Tickets to a show","A class pet"],
  ["Whom do the children ask to investigate?","A detective","A doctor","A coach","A librarian"],
  ["What does the black dress in the closet suggest?","The teacher used a disguise","The class will have a play","A shop is closing","The children won a prize"]
 ]),
 schoolBook(10,5240,"The Polar Express","Chris Van Allsburg","3.1",.5,
  "A train stops outside a boy’s house on Christmas Eve. His trip leads to a small gift that means more than a toy. Notice who can hear it at the end.",[
  ["When does the train arrive?","Christmas Eve","New Year’s Day","The first day of school","A birthday"],
  ["Where does the train go?","The North Pole","A desert","An island","A big city hotel"],
  ["What does the boy ask for?","A silver bell","A toy train","A sled","A watch"],
  ["Why does his gift go missing?","His pocket has a hole","The conductor keeps it","He drops it in a river","He trades it for cocoa"],
  ["What can the parents not hear?","The bell ringing","The children talking","The door opening","A dog barking"]
 ]),
 schoolBook(13,293,"Stone Fox","John Reynolds Gardiner","3.5",1,
  "A boy and his dog enter a race with the future of the family farm at stake. Pay close attention to the other racer’s reasons for competing and his decision near the finish.",[
  ["Who raises little Willy on the farm?","His grandfather","His older sister","A teacher","His aunt"],
  ["What does the family grow?","Potatoes","Oranges","Rice","Cotton"],
  ["Why must Willy raise money?","To pay taxes on the farm","To buy a bicycle","To travel overseas","To enter school"],
  ["Which event offers the money he needs?","A dogsled race","A rodeo","A spelling bee","A fishing contest"],
  ["How does Willy reach the finish line?","Carrying his dog","Riding in a truck","On skis","In another racer’s sled"]
 ]),
 schoolBook(16,1325,"Because of Winn-Dixie","Kate DiCamillo","6.0",5,
  "A girl new to town claims a stray dog to save him from the pound. He introduces her to neighbors with stories of their own. Think about why a party brings so many different people together.",[
  ["Where does Opal first find the dog?","A grocery store","A beach","A school","A library"],
  ["How does she choose his name?","She uses the store’s name","She asks her father","She reads his collar","She names him after a friend"],
  ["What does Opal’s father do?","He is a preacher","He is a librarian","He is a farmer","He drives a bus"],
  ["What frightens the dog?","Thunderstorms","Books","Music","Bicycles"],
  ["Who tells a story about a bear in a library?","Miss Franny Block","Otis","Gloria Dump","The preacher"]
 ]),
 schoolBook(20,262,"Freckle Juice","Judy Blume","2.0",.5,
  "Andrew wants freckles so badly that he buys a secret recipe from a classmate. Think about the promise behind the sale, the cost of trying it and how his teacher protects his feelings.",[
  ["Whose freckles does Andrew admire?","Nicky’s","Sharon’s","His teacher’s","His mother’s"],
  ["Why does he think freckles would help?","They might hide dirt on his neck","They would make him faster","He could stay up later","He could leave school early"],
  ["What does Sharon sell him?","A recipe","A bottle of juice","A magic pen","A photograph"],
  ["What happens after he drinks the mixture?","He feels sick","He grows taller","His hair turns red","He gets real freckles"],
  ["What does he use to make pretend freckles?","A blue marker","Chocolate","Paint from art class","A red pencil"]
 ])
];
// Complete original retellings, with local practice numbers.
const fables=[
 {id:9011,kind:0,title:'The Crow and the Pitcher',author:'Aesop • retold',level:'2.7',points:.5,art:14,theme:'isle',
 pages:['After a long flight over dry fields, a thirsty crow landed on a garden wall. There stood a tall pitcher. The crow peered inside. A little pool of water gleamed at the bottom.',
 'The crow stretched her neck. Her beak stopped just short of the water. She pushed the pitcher, but it was too heavy to tip. Then she noticed the small stones along the wall.',
 'Plink! She dropped a stone into the pitcher. The water rose a little. She added stone after stone until she could dip her beak in and drink. A dozen small steps had solved one big problem.'],
 questions:[
 ['What does the crow need?','Water','A nest','Food','A friend'],
 ['Why can’t she drink at first?','The water is too low','The water is frozen','A cat guards the wall','The pitcher is empty'],
 ['Why can’t she tip the pitcher?','It is too heavy','The handle is hot','It is tied down','It is broken'],
 ['What does she put into the pitcher?','Little stones','Flowers','Corn','Sticks'],
 ['How does her plan work?','The water rises','The pitcher cracks','Rain begins to fall','The wall tips over']
 ]},
 {id:9012,kind:0,title:'The Fox and the Grapes',author:'Aesop • retold',level:'2.6',points:.5,art:8,theme:'clockshop',
 pages:['A fox on his way home saw a bunch of purple grapes hanging from a vine. What a fine supper those would make! He could almost taste their sweet juice.',
 'He sprang up, but his teeth snapped shut on air. He ran back to the fence and took a flying leap. Still too low! He tried until his legs ached.',
 'A robin watched from a branch. The fox brushed the dust off his tail and raised his nose. “I prefer my fruit ripe,” he announced, and walked away. He had never tasted a single grape.'],
 questions:[
 ['What did the fox want at first?','Grapes','An apple','A place to sleep','Water'],
 ['Why did he leap into the air?','The fruit was high up','He heard a noise','He was racing a bird','The ground was hot'],
 ['Who watched him?','A robin','A crow','A dog','A mouse'],
 ['How many grapes did he taste?','None','One','Two','A whole bunch'],
 ['Why did he pretend the fruit was unripe?','He was embarrassed','He checked each grape','The bird told him','He had eaten enough']
 ]}
];
