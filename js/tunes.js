// Tunes for Rings a Bell. All of them are out of copyright. One line each: how well known (1 everybody, 2 most people, 3 only for Fiendish) | the name | the clue | about it | one count in milliseconds | up or down in semitones | the notes
// C to B is the middle octave, c to b the one above, a comma drops a note an octave and an apostrophe lifts it. ^ sharp, _ flat, z a rest. The number is how many counts it lasts.
export const TUNES=`
1|Twinkle, Twinkle, Little Star|A nursery rhyme|The tune is an old French one. Mozart wrote twelve variations on it.|230|0|C2C2G2G2A2A2G4F2F2E2E2D2D2C4
1|Jingle Bells|A Christmas song|James Lord Pierpont published it in 1857. It never mentions Christmas.|170|2|E2E2E4E2E2E4E2G2C3D1E8F2F2F3F1F2E2E2E1E1E2D2D2E2D4G4
1|Happy Birthday to You|You’ll all have sung it this year|Two sisters from Kentucky wrote the tune in 1893, as a good morning song for a classroom.|125|0|G,3G,1A,4G,4C4B,8G,3G,1A,4G,4D4C8G,3G,1G4E4C4B,4A,8F3F1E4C4D4C8
1|Frère Jacques|A nursery rhyme, and not an English one|He’s a sleepy monk who should be ringing the morning bells.|210|2|C2D2E2C2C2D2E2C2E2F2G4E2F2G4G1A1G1F1E2C2G1A1G1F1E2C2C2G,2C4C2G,2C4
2|Ode to Joy|Beethoven, and the anthem of Europe|From Beethoven’s Ninth. He was almost completely deaf when it was first played in 1824.|210|0|E2E2F2G2G2F2E2D2C2C2D2E2E3D1D4E2E2F2G2G2F2E2D2C2C2D2E2D3C1C4
1|London Bridge Is Falling Down|A nursery rhyme|People have been singing about it since at least the 1700s.|190|0|G3A1G2F2E2F2G4D2E2F4E2F2G4G3A1G2F2E2F2G4D4G4E2C6
1|Row, Row, Row Your Boat|A nursery rhyme|An American rhyme from 1852. It works as a round, if everybody behaves.|170|0|C3C3C2D1E3E2D1E2F1G6c1c1c1G1G1G1E1E1E1C1C1C1G2F1E2D1C6
1|Mary Had a Little Lamb|A nursery rhyme|In 1877 Thomas Edison spoke the words into his new phonograph, one of the first recordings ever.|200|0|E2D2C2D2E2E2E4D2D2D4E2G2G4E2D2C2D2E2E2E2E2D2D2E2D2C6
1|Silent Night|A Christmas carol|First sung in an Austrian village church on Christmas Eve 1818, with a guitar.|200|0|G3A1G2E6G3A1G2E6d4d2B6c4c2G6
1|Good King Wenceslas|A Christmas carol|The tune is much older than the words, and it was a song about spring.|190|3|C2C2C2D2C2C2G,4A,2G,2A,2B,2C4C4C2C2C2D2C2C2G,4A,2G,2A,2B,2C4C4
1|We Wish You a Merry Christmas|A Christmas song|It gets quite insistent about the figgy pudding.|125|2|G,4C4C2D2C2B,2A,4A,4A,4D4D2E2D2C2B,4G,4G,4E4E2F2E2D2C4A,4G,2G,2A,4D4B,4C8
1|Deck the Halls|A Christmas carol|The tune is Welsh, and it was a New Year’s song.|180|0|G3F1E2D2C2D2E2C2D1E1F1D1E3D1C2B,2C4G3F1E2D2C2D2E2C2D1E1F1D1E3D1C2B,2C4
1|O Christmas Tree|A Christmas carol|It’s German. O Tannenbaum means O fir tree.|130|3|G,4C3C1C4D4E3E1E6E2D2E2F4B,4D4C4
1|God Save the King|Everybody stands up for it|The words change to fit whoever’s on the throne.|190|0|C2C2D2B,3C1D2E2E2F2E3D1C2D2C2B,2C6
1|Auld Lang Syne|You only sing it once a year|Robert Burns sent the words in to be printed in 1788. Hardly anybody knows the second verse.|130|0|G,4C6C2C4E4D6C2D4E4C6C2E4G4A12A4G6E2E4C4D6C2D4E4C6A,2A,4G,4C12
1|When the Saints Go Marching In|Football crowds love it|A hymn that every jazz band in New Orleans made its own.|180|0|C2E2F2G10C2E2F2G10C2E2F2G4E4C4E4D10
1|Yankee Doodle|An American song, about a man on a pony|British soldiers sang it to make fun of the Americans, who liked it and kept it.|160|2|C2C2D2E2C2E2D2G,2C2C2D2E2C4B,4C2C2D2E2F2E2D2C2B,2G,2A,2B,2C4C4
2|Oh! Susanna|An American song, with a banjo in it|Stephen Foster wrote it in 1848, and the California gold miners took it with them.|150|0|C1D1E2G2G3A1G2E2C3D1E2E2D2C2D6C1D1E2G2G3A1G2E2C3D1E2E2D2D2C6
2|Für Elise|Beethoven, on the piano|Beethoven never published it, and nobody’s sure who Elise was.|210|0|e1^d1e1^d1e1B1d1c1A3C1E1A1B3E1^G1B1c3E1e1^d1e1^d1e1B1d1c1A3
2|Swan Lake|A ballet|Tchaikovsky’s ballet from 1877. This is the oboe, being a swan.|170|0|e8A2B2c2d2e6c2e6c2e6A2c2A2F2c2A8
2|In the Hall of the Mountain King|You’ll know it from the Alton Towers adverts|Grieg wrote it for a play called Peer Gynt. It’s about being chased by trolls.|190|-5|A1B1c1d1e1c1e2^d1B1^d2d1_B1d2A1B1c1d1e1c1e1a1g1e1c1e1g4
2|A Little Night Music|Mozart|Mozart finished it in 1787. He called it Eine kleine Nachtmusik.|125|-5|c4z2G2c4z2G2c2G2c2e2g4z4f4z2d2f4z2d2f2d2B2d2G4
1|Beethoven’s Fifth Symphony|The composer was deaf|The most famous four notes in music.|170|0|G1G1G1_E8z1F1F1F1D10z1G1G1G1_E1_A1_A1_A1G1_e1_e1_e1c5
1|The William Tell Overture|The Lone Ranger rides to it|Rossini’s opera is about the man with the crossbow. Many people think of the Lone Ranger.|115|-3|G1G1G2G1G1G2G1G1c2d2e2G1G1G2G1G1c2e2d2B2G2G1G1G2G1G1G2G1G1c2d2e2c1e1g4f1e1d1c2e2c2
1|The Can-Can|High kicks and frilly skirts|From Offenbach’s Orpheus in the Underworld. All the gods join in.|165|0|C4D1F1E1D1G2G2G1A1E1F1D2D2D1F1E1D1C1c1B1A1G1F1E1D1C4D1F1E1D1G2G2G1A1E1F1D2D2D1F1E1D1C1G1D1E1C4
2|Greensleeves|Henry VIII didn’t write it. Ice cream vans play it|The old story that Henry VIII wrote it is almost certainly not true.|190|0|A2c4d2e3f1e2d4B2G3A1B2c4A2A3^G1A2B4^G2E4
2|Scarborough Fair|Simon and Garfunkel sang it, and it’s got herbs in it|The singer asks for impossible presents, like a shirt with no seams.|170|0|D4D2A2A2A2E3F1E2D6z2A2c2d4c2A2B2G2A6
2|Danny Boy|An Irish song|The tune’s from Ireland. The words were written by an English lawyer.|190|0|B,1C1D1E3D1E1A1G1E1D1C1A,3C1E1F1G3A1G1E1C1E1D5
1|Amazing Grace|A hymn, often on the bagpipes|John Newton wrote the words in the 1770s, after years at sea and a very bad storm.|150|2|G,4C8E2C2E8D4C8A,4G,8G,4C8E2C2E8D4G12
2|The Skye Boat Song|A Scottish song, and the start of Outlander|It’s about Bonnie Prince Charlie getting away, dressed as a maid.|180|3|G,3A,1G,2C4C2D3E1D2G6E3D1E2A,4A,2G,6
1|Drunken Sailor|A sea shanty|Sailors sang it while they hauled on the ropes.|150|0|A2A1A1A2A1A1A2D2F2A2G2G1G1G2G1G1G2C2E2G2A2A1A1A2A1A1A2B2c2d2c2A2G2E2D4D4
1|Pop Goes the Weasel|A nursery rhyme|Nobody really knows what the weasel is, or why it pops.|180|2|C2C1D2D1E1G1E1C3C2C1D2D1E3C3C2C1D2D1E1G1E1C3A3D2F1E3C3
1|Baa, Baa, Black Sheep|A nursery rhyme|It has the same tune as Twinkle, Twinkle, with a few more notes in it.|210|0|C2C2G2G2A1B1c1A1G4F2F2E2E2D2D2C4
1|Three Blind Mice|A nursery rhyme|It was first printed in 1609. The farmer’s wife doesn’t come out of it well.|190|0|E3D3C6E3D3C6G3F2F1E6G3F2F1E5G1c2c1B1A1B1c2G1G2
1|Old MacDonald Had a Farm|Bring your own animal noises|The song gets longer with every animal, until somebody begs for mercy.|180|-3|c2c2c2G2A2A2G4e2e2d2d2c6G2c2c2c2G2A2A2G4e2e2d2d2c6
1|The Wheels on the Bus|A nursery rhyme|They go round and round. All day long.|185|3|G,2C2C1C1C2E2G2E2C4D4B,4G,4G4E4C4
1|Incy Wincy Spider|A nursery rhyme|He never does learn about the rain.|180|3|G,1C2C1C2D1E3E2E1D2C1D2E1C6
1|This Old Man|A nursery rhyme|He played knick-knack on almost everything.|180|0|G2E2G4G2E2G4A2G2F2E2D2E2F4
1|Here Comes the Bride|Somebody’s in white|Wagner wrote it for an opera in which the marriage lasts one night.|150|0|G,4C3C1C8G,4D3B,1C8G,4C3F1F6E2D4C4B,4C4D8
1|Land of Hope and Glory|The Last Night of the Proms|Elgar said that a tune like this comes once in a lifetime.|230|-5|c4B1c1d2A4G4F4E1F1G2D8
3|Pachelbel’s Canon|Played at half the weddings in Britain|The cellist plays the same eight notes 28 times.|230|-3|e4d4c4B4A4G4A4B4c4B4A4G4F4E4F4D4
2|The Blue Danube|A waltz. The space station spins to it in 2001|Johann Strauss wrote it in 1866. Vienna plays it every New Year’s Day.|140|0|C2C2E2G2G4g2g4e2e4C2C2E2G2G4g2g4f2f4
2|The Toreador Song|From an opera, with a bull in it|From Bizet’s Carmen. He’s a bullfighter, and he’s very pleased with himself.|180|2|G4A3G1E4E4E3D1E3F1E8F4D3G1E8C4A,3D1G,8
2|The Sugar Plum Fairy|From The Nutcracker|From The Nutcracker. Tchaikovsky wrote it for a celesta, which had only just been invented.|190|12|G1E1G2^F2^D2E2D1D1D2^C1^C1^C2C1C1C2B,1E1C1E1B,4
2|Spring, from The Four Seasons|Vivaldi. You’ll have heard it on hold|Vivaldi put birds, a storm and a sleeping goatherd into it.|175|4|C2E2E2E2D1C1G6G1F1E2E2E2D1C1G6G1F1E2F1G1F2E2D4
2|The Hallelujah Chorus|The same word, over and over|From Handel’s Messiah. He wrote the whole thing in about 24 days.|190|2|c3G1A2G2z2c3G1A2G2z2c3G1A2G2
1|Hark! The Herald Angels Sing|A Christmas carol|Mendelssohn wrote the tune, and not for Christmas at all.|125|5|G,4C4C6B,2C4E4E4D4G4G4G6F2E4D4E8
1|O Come, All Ye Faithful|A Christmas carol|It was first sung in Latin, as Adeste Fideles.|125|7|C4C8G,4C4D8G,8E4D4E4F4E8D8
1|Joy to the World|A Christmas carol|It begins by walking straight down the scale.|125|2|c8B6A2G12F4E8D8C12G4A12A4B12B4c12
1|The First Nowell|A Christmas carol|The angel said it to certain poor shepherds.|170|2|E1D1C3D1E1F1G4A1B1c2B2A2G4A1B1c2B2A2G2A2B2c2G2F2E4
1|God Rest Ye Merry, Gentlemen|A Christmas carol|The comma goes after “merry”. It means may God keep you merry.|125|2|A,4A,4E4E4D4C4B,4A,4G,4A,4B,4C4D4E8
1|We Three Kings|A Christmas carol|The Bible never says that there were three of them.|180|0|E4D2C4A,2B,2C2B,2A,6E4D2C4A,2B,2C2B,2A,6
2|In the Bleak Midwinter|A Christmas carol|Christina Rossetti wrote the poem. Gustav Holst wrote this tune.|150|5|E6F2G4E4D8C8D4E4D4A,4D16
2|Ding Dong Merrily on High|A Christmas carol|The tune was a French dance from the 1500s.|160|0|c2c2d1c1B1A1G6G2A2c2c2B2c4c4
1|The Twelve Days of Christmas|A Christmas song, with a lot of birds|If you got all of the presents, there’d be 364.|170|5|G,1G,1C2C1C1C2B,1C1D1E1F1D1E4
1|Carol of the Bells|A Christmas tune. You’ll have heard it in Home Alone|A Ukrainian composer, Mykola Leontovych, made it from an old New Year chant.|170|0|c2B1c1A2c2B1c1A2c2B1c1A2c2B1c1A2
2|O Holy Night|A Christmas carol|A French carol from 1847. The high note near the end has frightened singers ever since.|170|0|E3E2E1G3G2G1A2F1A2c1G5E3
1|Daisy Bell|It’s about a bicycle|In 1961 it became one of the first songs ever sung by a computer.|110|-5|g12e12c12G12A4B4c4A8c4G24
1|The Entertainer|A piano rag, from the film The Sting|Scott Joplin wrote it in 1902. It was a hit again in the 1970s, in a film about con men.|125|0|D1^D1E1c2E1c2E1c5c1d1^d1e1c1d1e2B1d2c6
2|Toccata and Fugue|A haunted house with an organ in it|By Bach, and by every haunted house with an organ in it.|170|0|a1g1a8z2g1f1e1d1^c4d8
2|Brahms’s Lullaby|It should send you to sleep|He wrote it for a friend who’d just had a baby.|170|3|E2E2G8E2E2G8E2G2c4B6A2A4G4D2E2F4D4D2E2F8D2F2B2A2G4B4c8
3|Minuet in G|Everybody who learns the piano plays it|Everybody used to think it was by Bach. It’s really by a man called Petzold.|180|7|G4C2D2E2F2G4C4C4A4F2G2A2B2c4C4C4
2|La Cucaracha|A Mexican song, and a favourite of car horns|It’s Spanish for the cockroach, and he can’t walk any more.|150|0|C1C1C1F3A2C1C1C1F3A5F2F1E1E1D1D1C5
2|Morning, from Peer Gynt|The sun’s coming up|Grieg’s sunrise. It’s in the desert, not in Norway.|200|4|G2E2D2C2D2E2G2E2D2C2D1E1D1E1G2E2G2A2E2A2G2E2D2C6
2|The New World Symphony|The Hovis advert|Dvořák wrote it in America. In Britain, it’s often the one with the bread on the hill.|200|1|E3G1G4E3D1C4D3E1G3E1D8
3|Rondo alla Turca|Mozart, on the piano|Mozart, pretending to be a Turkish marching band.|150|0|B1A1^G1A1c4d1c1B1c1e4f1e1^d1e1b1a1^g1a1b1a1^g1a1c'4
1|My Bonnie Lies Over the Ocean|Bring back, bring back|Everybody wants her back, and nobody’s bought a ticket.|140|3|G,4E6D2C4D4C4A,4G,4E,12G,4E6D2C4C4B,4C4D12
1|She’ll Be Coming Round the Mountain|Singing ay, ay, yippee|She’ll be driving six white horses when she comes.|160|3|G,2A,2C2C2C2C2A,2G,2E,2G,2C8C2D2E2E2E2E2G2E2D2C2D8
1|Oh My Darling, Clementine|It’s about a miner’s daughter|She fell in the river, and he couldn’t swim. It’s supposed to be funny.|130|5|C3C1C4G,4E3E1E4C4C3E1G6G2F2E2D8
1|Hot Cross Buns|A nursery rhyme|The street sellers shouted it on Good Friday morning.|180|0|E4D4C8E4D4C8C2C2C2C2D2D2D2D2E4D4C8
1|Kumbaya|One for the campfire|It means come by here.|180|0|C2E2G4G4G4A4A4G8C2E2G4G4G4F4E4D8
2|Michael, Row the Boat Ashore|One for the campfire|It was first written down in the 1860s, on an island off South Carolina.|150|0|C4E4G6E2G4A4G8E4G4A8G8
2|La Marseillaise|A national anthem|France’s national anthem was written in one night in 1792.|150|0|G,1G,3G,1C4C4D4D4G6E2C3
2|The Star-Spangled Banner|A national anthem|The tune was borrowed from a London gentlemen’s club.|170|0|G3E1C4E4G4c8e3d1c4E4^F4G8
1|For He’s a Jolly Good Fellow|You sing it to somebody who’s done well|It has the same tune as a French song about the Duke of Marlborough.|170|0|C1E2E1E1D1E1F3E2E1D2D1D1C1D1E3C2D1E2E1E1D1E1F3A2A1G2G1F1E1D1C5
3|La donna è mobile|From an opera, about how you can’t trust women|From Verdi’s Rigoletto. The story goes that he kept it secret until the last minute, so the gondoliers wouldn’t get hold of it.|180|2|E2E2E2G3F1D4D2D2D2F3E1C4
2|Shave and a Haircut|It’s a way to knock on a door|Two bits. You’ll have knocked on a door like this.|200|0|C2G,1G,1A,2G,2z2B,2C2
1|Big Ben’s chimes|You’ll hear it at midnight on New Year’s Eve|The bells of Westminster. They came from a church in Cambridge.|230|0|E4C4D4G,8z2G,4D4E4C8z2E4D4C4G,8z2G,4D4E4C8
1|The music from 2001: A Space Odyssey|A film with a very clever computer|Richard Strauss wrote it in 1896, long before anybody went to space. Its real name is Also sprach Zarathustra.|200|0|C6G6c10z1e1_e10z2C6G6c10z1_e1e10
2|I Vow to Thee, My Country|Rugby fans know it as World in Union|The tune is Jupiter, from Holst’s Planets.|170|3|E1G1A3c1B2G1c1d1c2B2A1B1A2G2E4
1|The Tetris tune|A computer game, with falling blocks|It’s a Russian folk song called Korobeiniki, about a pedlar and his wares.|195|0|e2B1c1d2c1B1A2A1c1e2d1c1B3c1d2e2c2A2A4z1d2f1a2g1f1e3c1e2d1c1B2B1c1d2e2c2A2A4
1|The Nokia ringtone|You had one of these phones. Or your dad did|It’s a tiny piece of a guitar waltz, written by Francisco Tárrega in 1902.|150|0|e1d1^F2^G2^c1B1D2E2B1A1^C2E2A6
1|The Funeral March|Cartoons play it when somebody’s had it|Chopin wrote it in the 1830s, and it was played at his own funeral.|330|0|C4C3C1C4_E3D1D3C1C3B,1C6
1|Away in a Manger|A Christmas carol|People used to say that Martin Luther wrote it. He didn’t. It’s American, from the 1880s.|270|0|c2c3_B1A2A3G1F2F2E2D2C4C2C3D1C2C2G2E2D2C2F2A4
1|I Saw Three Ships|A Christmas carol|Three ships, sailing to Bethlehem, which is nowhere near the sea.|165|0|_E1_A2_A1_B2c1_e2c1_B2_d1c2_A1_A2c1_B2G1_E3
1|The Holly and the Ivy|A Christmas carol|Cecil Sharp heard a woman singing it in Gloucestershire, and wrote it down.|250|0|G2G1G1G2e2d2B3G1G1G1G2e2d4d1c1B1A1G2B1B1E1E1D2G1A1B1c1B2A2G4
2|O Little Town of Bethlehem|A Christmas carol|The British tune is an old folk song. Americans sing it to a different one.|290|0|C2F2F2F2G2A1G1A1_B1c2A2_B2A1F1G2G2F6
1|Hickory Dickory Dock|A nursery rhyme|The mouse runs up the clock, and thinks better of it.|190|0|^F1G1A1A1B1^c1d5A1^F1G1A1A1B1^c1d5A1d2d1^c2^c1B2B1A3
1|Humpty Dumpty|A nursery rhyme|Nothing in the rhyme says that he’s an egg.|200|0|D2F1_E2G1F1G1A1_B3D2F1_E2G1F1D1_B,1C3
1|Oranges and Lemons|A nursery rhyme, full of churches|It’s the bells of London, talking to each other about money.|200|0|e2^c2e2^c2A2B1^c1d2B2e2^c2A4e1e1^c2e2^c2A2B1^c1d2B2e2^c2A4
1|There’s a Hole in My Bucket|It goes round and round, and nothing gets fixed|Dear Liza could just have lent him hers.|210|0|G1A1B2D2D2E2G2D2E2G2D2E2G2A1A1B2D2D2E2G2D2E2G2^F2G4
1|Ring a Ring o’ Roses|A nursery rhyme, and everybody ends up on the floor|People say it’s about the plague. The experts don’t think so.|220|0|G2G1E2A1G3E2F1G2G1E2A1G3E3
1|Waltzing Matilda|Australia|Nobody waltzes. A matilda is the bundle a tramp carries on his back.|135|0|c4c3c1c4A4f4f3e1d4c4c4c3c1d4c3c1c4_B2A2G4
1|The Sailor’s Hornpipe|Popeye, and the Last Night of the Proms|Sailors danced to it on deck, to keep fit.|120|0|A1G1^F1A1d1^c1d2A1G1^F1A1d1^c1d2A1^G1A1^c1e1d1^c1B1A1^G1A1^c1e1d1^c1B1A1G1^F1A1d1^c1d2A1G1^F1A1d1^c1d2A2B1^c1d1B1^c1d1e1^c1^f2d2d2
2|The Captain Pugwash tune|A children’s cartoon, with pirates|Its real name is the Trumpet Hornpipe, and it’s much older than the Black Pig.|115|0|D1E1^F1G2G1G1G2G2B1G1B1d1g1d1B1G1D2D1D1D2D2^F1D1^F1A1d1c1A1^F1G2G1G1G2G2B1G1B1d1g4
2|The British Grenadiers|Soldiers, marching|The Grenadier Guards still march to it.|185|0|A2d1^c1d1e1^f2e1^f1g1^f1e1d1^c2B1A1d2^c2d2e2^f2e1^f1g1^f1e1d1^c4
2|The Irish Washerwoman|An Irish jig|It’s one of the most famous jigs there is.|125|0|d1c1B1G1G1D1G1G1B1G1B1d1c1B1c1A1A1E1A1A1c1A1c1e1d1c1B1G1G1D1G1G1B1G1B1d1c1B1c1B1c1A1d1c1B1G1G1G2
2|Bobby Shafto|A nursery rhyme, with silver buckles|He’s gone to sea, and he says he’ll come back and marry her.|200|0|_B1_B1_B1_e1d1f1d1_B1F1F1F1_B1A1c1A1F1_B1A1_B1_e1d1f1d1_B1c1_e1c1A1_B2_B2
1|Glory, Glory, Hallelujah|Football crowds sing it, and so did American soldiers|It was a camp meeting song, then John Brown’s Body, and then the Battle Hymn of the Republic.|170|0|A1A2A1A2G1^F2A1d2e1^f2^f1^f2e1d3d2^c1B2B1B2^c1d2^c1d2B1A2B1A2^F1A5
2|The Mexican Hat Dance|Sombreros|In Mexico it’s called the Jarabe Tapatío, and it’s their national dance.|160|0|e1^d1e1^c1c1^c1A1^G1A1E2z1^C1D1E1^F1^G1A1B1^c1d1B2z1d1^c1d1B1^A1B1^G1G1^G1E2
2|The Tarantella|Italy, or at least its restaurants|People in southern Italy said that the dance cured a spider’s bite.|150|0|e2e1B2B1e2e1B3B2B1c2c1c1d1c1B3
1|The Ride of the Valkyries|The helicopters in Apocalypse Now|Wagner wrote it for women on flying horses, who carry off dead heroes.|115|0|B3^F1B2d6B6d3B1d2^f6d6^f3d1^f2a6A6d3A1d2^f14
2|Boléro|Torvill and Dean won Olympic gold to it, in 1984|Ravel’s drummer plays the same two bars for about a quarter of an hour.|200|0|c6B1c1d1c1B1A1c2c1A1c6B1c1A1G1E1F1G8
`.trim().split('\n').map(t=>{ const [l,a,clue,about,ms,up,s]=t.split('|'); return {l:+l,a,clue:clue+'.',about,ms:+ms,up:+up,s,xmas:/Christmas/.test(clue+a)}; });
const STEP={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
// a tune as [when, which note, how long], in seconds and semitones
export function notesOf({ms,up,s}){ const out=[]; let t=0; for(const m of s.matchAll(/([\^_]?)([A-Ga-gz])([,']*)(\d*)/g)){ const d=(+m[4]||1)*ms/1000; if(m[2]!=='z'){ const low=m[2].toUpperCase(); let n=60+STEP[low]+(m[2]===low?0:12)+(m[1]==='^'?1:m[1]==='_'?-1:0)+ +up; for(const c of m[3]) n+=c===','?-12:12; out.push([t,n,d]); } t+=d; } return out; }
