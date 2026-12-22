import type { MessageDescriptor } from 'react-intl';

import { messages } from '../../messages';
import {
	Apple,
	Avocado,
	Badger,
	Bat,
	Bear,
	Beaver,
	Bee,
	Bison,
	Blossom,
	Blowfish,
	Blueberries,
	Boar,
	Broccoli,
	Butterfly,
	Cactus,
	Camel,
	Candy,
	Capsicum,
	Carrot,
	Cat,
	Caterpiller,
	Cherry,
	Chili,
	Clover,
	Coconut,
	Cookie,
	Corn,
	Cow,
	Crab,
	Crocodile,
	Deer,
	Dinosaur,
	Dodo,
	Dog,
	Dolphin,
	Donut,
	Dragon,
	Duck,
	Elephant,
	Fish,
	Flamingo,
	Fox,
	Frog,
	Giraffe,
	Gorilla,
	Grape,
	Hedgehog,
	Hippo,
	Kangaroo,
	Kiwi,
	Koala,
	Lemon,
	Lettuce,
	Lion,
	Lizard,
	Llama,
	Lobster,
	Mango,
	Melon,
	Monkey,
	Mouse,
	Octopus,
	Olive,
	Orange,
	Orangutan,
	Otter,
	Owl,
	Ox,
	Oyster,
	Panda,
	Parrot,
	Peacock,
	Pear,
	Penguin,
	Pig,
	Pineapple,
	Poodle,
	Rabbit,
	Raccoon,
	Rhino,
	Robot,
	Rose,
	Seal,
	Seedling,
	Shark,
	Shrimp,
	Skunk,
	Sloth,
	Snail,
	Snake,
	Snowman,
	Squid,
	Squirrel,
	Strawberry,
	Sunflower,
	Tiger,
	Tomato,
	Tree,
	Trex,
	TropicalFish,
	Turkey,
	Turtle,
	Watermelon,
	Whale,
	Wolf,
} from '../assets';

function asset<Id extends string>(
	id: Id,
	getSrc: () => string,
	messageDescriptor: MessageDescriptor,
) {
	return {
		id,
		get src() {
			return getSrc();
		},
		messageDescriptor,
	};
}

export const ANONYMOUS_ASSETS: readonly [
	{
		readonly id: 'alligator';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'alpaca';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'ape';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'apple';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'avocado';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'baboon';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'badger';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'bat';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'bear';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'beaver';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'bee';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'bird';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'bison';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'blobfish';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'blossom';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'blowfish';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'blueberries';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'boar';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'broccoli';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'buffalo';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'bug';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'bull';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'bunny';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'butterfly';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'cactus';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'camel';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'candy';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'cantaloupe';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'capsicum';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'carrot';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'cat';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'caterpiller';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'chameleon';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'cherry';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'chili';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'chimp';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'chimpanzee';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'clover';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'clownfish';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'cobra';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'coconut';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'cod';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'cookie';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'corn';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'cow';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'crab';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'crocodile';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'deer';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'dinosaur';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'dodo';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'dog';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'dolphin';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'donut';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'dragon';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'duck';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'elephant';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'elk';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'fish';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'flamingo';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'fox';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'frog';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'gecko';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'giraffe';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'gorilla';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'grape';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'hammerhead';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'hedgehog';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'hippo';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'kangaroo';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'kitten';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'kiwi';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'koala';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'lemon';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'leopard';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'lettuce';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'lion';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'lizard';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'llama';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'lobster';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'macaque';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'mango';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'melon';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'millipede';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'monkey';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'mouse';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'octopus';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'olive';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'orange';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'orangutan';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'otter';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'owl';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'ox';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'oyster';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'panda';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'parrot';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'peacock';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'pear';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'penguin';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'pig';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'pineapple';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'poodle';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'puppy';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'python';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'rabbit';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'raccoon';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'rat';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'rhino';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'robot';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'rose';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'seal';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'seedling';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'shark';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'shrimp';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'skunk';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'sloth';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'snail';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'snake';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'snowman';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'squid';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'squirrel';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'strawberry';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'sunfish';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'sunflower';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'tiger';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'tomato';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'tortoise';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'tree';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'trex';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'trout';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'turkey';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'turtle';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'wasp';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'watermelon';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'whale';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
	{
		readonly id: 'wolf';
		readonly messageDescriptor: MessageDescriptor;
		readonly src: string;
	},
] = [
	asset('alligator', () => Crocodile, messages.alligator),
	asset('alpaca', () => Llama, messages.alpaca),
	asset('ape', () => Orangutan, messages.ape),
	asset('apple', () => Apple, messages.apple),
	asset('avocado', () => Avocado, messages.avocado),
	asset('baboon', () => Orangutan, messages.baboon),
	asset('badger', () => Badger, messages.badger),
	asset('bat', () => Bat, messages.bat),
	asset('bear', () => Bear, messages.bear),
	asset('beaver', () => Beaver, messages.beaver),
	asset('bee', () => Bee, messages.bee),
	asset('bird', () => Owl, messages.bird),
	asset('bison', () => Bison, messages.bison),
	asset('blobfish', () => Fish, messages.blobfish),
	asset('blossom', () => Blossom, messages.blossom),
	asset('blowfish', () => Blowfish, messages.blowfish),
	asset('blueberries', () => Blueberries, messages.blueberries),
	asset('boar', () => Boar, messages.boar),
	asset('broccoli', () => Broccoli, messages.broccoli),
	asset('buffalo', () => Bison, messages.buffalo),
	asset('bug', () => Butterfly, messages.bug),
	asset('bull', () => Cow, messages.bull),
	asset('bunny', () => Rabbit, messages.bunny),
	asset('butterfly', () => Butterfly, messages.butterfly),
	asset('cactus', () => Cactus, messages.cactus),
	asset('camel', () => Camel, messages.camel),
	asset('candy', () => Candy, messages.candy),
	asset('cantaloupe', () => Melon, messages.cantaloupe),
	asset('capsicum', () => Capsicum, messages.capsicum),
	asset('carrot', () => Carrot, messages.carrot),
	asset('cat', () => Cat, messages.cat),
	asset('caterpiller', () => Caterpiller, messages.caterpiller),
	asset('chameleon', () => Lizard, messages.chameleon),
	asset('cherry', () => Cherry, messages.cherry),
	asset('chili', () => Chili, messages.chili),
	asset('chimp', () => Monkey, messages.chimp),
	asset('chimpanzee', () => Monkey, messages.chimpanzee),
	asset('clover', () => Clover, messages.clover),
	asset('clownfish', () => TropicalFish, messages.clownfish),
	asset('cobra', () => Snake, messages.cobra),
	asset('coconut', () => Coconut, messages.coconut),
	asset('cod', () => Fish, messages.cod),
	asset('cookie', () => Cookie, messages.cookie),
	asset('corn', () => Corn, messages.corn),
	asset('cow', () => Cow, messages.cow),
	asset('crab', () => Crab, messages.crab),
	asset('crocodile', () => Crocodile, messages.crocodile),
	asset('deer', () => Deer, messages.deer),
	asset('dinosaur', () => Dinosaur, messages.dinosaur),
	asset('dodo', () => Dodo, messages.dodo),
	asset('dog', () => Dog, messages.dog),
	asset('dolphin', () => Dolphin, messages.dolphin),
	asset('donut', () => Donut, messages.donut),
	asset('dragon', () => Dragon, messages.dragon),
	asset('duck', () => Duck, messages.duck),
	asset('elephant', () => Elephant, messages.elephant),
	asset('elk', () => Deer, messages.elk),
	asset('fish', () => Fish, messages.fish),
	asset('flamingo', () => Flamingo, messages.flamingo),
	asset('fox', () => Fox, messages.fox),
	asset('frog', () => Frog, messages.frog),
	asset('gecko', () => Lizard, messages.gecko),
	asset('giraffe', () => Giraffe, messages.giraffe),
	asset('gorilla', () => Gorilla, messages.gorilla),
	asset('grape', () => Grape, messages.grape),
	asset('hammerhead', () => Shark, messages.hammerhead),
	asset('hedgehog', () => Hedgehog, messages.hedgehog),
	asset('hippo', () => Hippo, messages.hippo),
	asset('kangaroo', () => Kangaroo, messages.kangaroo),
	asset('kitten', () => Cat, messages.kitten),
	asset('kiwi', () => Kiwi, messages.kiwi),
	asset('koala', () => Koala, messages.koala),
	asset('lemon', () => Lemon, messages.lemon),
	asset('leopard', () => Tiger, messages.leopard),
	asset('lettuce', () => Lettuce, messages.lettuce),
	asset('lion', () => Lion, messages.lion),
	asset('lizard', () => Lizard, messages.lizard),
	asset('llama', () => Llama, messages.llama),
	asset('lobster', () => Lobster, messages.lobster),
	asset('macaque', () => Monkey, messages.macaque),
	asset('mango', () => Mango, messages.mango),
	asset('melon', () => Watermelon, messages.melon),
	asset('millipede', () => Caterpiller, messages.millipede),
	asset('monkey', () => Monkey, messages.monkey),
	asset('mouse', () => Mouse, messages.mouse),
	asset('octopus', () => Octopus, messages.octopus),
	asset('olive', () => Olive, messages.olive),
	asset('orange', () => Orange, messages.orange),
	asset('orangutan', () => Orangutan, messages.orangutan),
	asset('otter', () => Otter, messages.otter),
	asset('owl', () => Owl, messages.owl),
	asset('ox', () => Ox, messages.ox),
	asset('oyster', () => Oyster, messages.oyster),
	asset('panda', () => Panda, messages.panda),
	asset('parrot', () => Parrot, messages.parrot),
	asset('peacock', () => Peacock, messages.peacock),
	asset('pear', () => Pear, messages.pear),
	asset('penguin', () => Penguin, messages.penguin),
	asset('pig', () => Pig, messages.pig),
	asset('pineapple', () => Pineapple, messages.pineapple),
	asset('poodle', () => Poodle, messages.poodle),
	asset('puppy', () => Dog, messages.puppy),
	asset('python', () => Snake, messages.python),
	asset('rabbit', () => Rabbit, messages.rabbit),
	asset('raccoon', () => Raccoon, messages.raccoon),
	asset('rat', () => Mouse, messages.rat),
	asset('rhino', () => Rhino, messages.rhino),
	asset('robot', () => Robot, messages.robot),
	asset('rose', () => Rose, messages.rose),
	asset('seal', () => Seal, messages.seal),
	asset('seedling', () => Seedling, messages.seedling),
	asset('shark', () => Shark, messages.shark),
	asset('shrimp', () => Shrimp, messages.shrimp),
	asset('skunk', () => Skunk, messages.skunk),
	asset('sloth', () => Sloth, messages.sloth),
	asset('snail', () => Snail, messages.snail),
	asset('snake', () => Snake, messages.snake),
	asset('snowman', () => Snowman, messages.snowman),
	asset('squid', () => Squid, messages.squid),
	asset('squirrel', () => Squirrel, messages.squirrel),
	asset('strawberry', () => Strawberry, messages.strawberry),
	asset('sunfish', () => TropicalFish, messages.sunfish),
	asset('sunflower', () => Sunflower, messages.sunflower),
	asset('tiger', () => Tiger, messages.tiger),
	asset('tomato', () => Tomato, messages.tomato),
	asset('tortoise', () => Turtle, messages.tortoise),
	asset('tree', () => Tree, messages.tree),
	asset('trex', () => Trex, messages.trex),
	asset('trout', () => Fish, messages.trout),
	asset('turkey', () => Turkey, messages.turkey),
	asset('turtle', () => Turtle, messages.turtle),
	asset('wasp', () => Bee, messages.wasp),
	asset('watermelon', () => Watermelon, messages.watermelon),
	asset('whale', () => Whale, messages.whale),
	asset('wolf', () => Wolf, messages.wolf),
] as const;
