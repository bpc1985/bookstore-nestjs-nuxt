import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import * as bcryptjs from 'bcryptjs';

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || 'file:./prisma/bookstore.db',
});

const prisma = new PrismaClient({ adapter });

const CATEGORIES = [
  { name: 'Fiction', description: 'Fictional literature including novels and short stories' },
  { name: 'Non-Fiction', description: 'Factual books including biographies, history, and science' },
  { name: 'Science Fiction', description: 'Speculative fiction dealing with imaginative concepts' },
  { name: 'Fantasy', description: 'Fiction set in imaginary universes with magical elements' },
  { name: 'Mystery', description: 'Fiction dealing with the solution of a crime or puzzle' },
  { name: 'Romance', description: 'Fiction focused on romantic relationships' },
  { name: 'Thriller', description: 'Fiction characterized by suspense, excitement, and tension' },
  { name: 'Biography', description: 'Accounts of real people\'s lives' },
  { name: 'Self-Help', description: 'Books aimed at personal improvement' },
  { name: 'Technology', description: 'Books about computers, programming, and technology' },
];

const FIRST_NAMES = [
  'James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda',
  'David', 'Elizabeth', 'William', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica',
  'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Nancy', 'Daniel', 'Lisa',
  'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra', 'Donald', 'Ashley',
  'Steven', 'Dorothy', 'Paul', 'Emily', 'Andrew', 'Donna', 'Joshua', 'Michelle',
  'Kenneth', 'Carol', 'Kevin', 'Amanda', 'Brian', 'Melissa', 'George', 'Deborah',
  'Edward', 'Stephanie', 'Ronald', 'Rebecca', 'Timothy', 'Sharon', 'Jason', 'Laura',
  'Jeffrey', 'Cynthia', 'Ryan', 'Kathleen', 'Jacob', 'Amy', 'Gary', 'Shirley',
  'Nicholas', 'Angela', 'Eric', 'Helen', 'Jonathan', 'Anna', 'Stephen', 'Brenda',
  'Larry', 'Pamela', 'Justin', 'Nicole', 'Scott', 'Emma', 'Brandon', 'Samantha',
  'Benjamin', 'Katherine', 'Samuel', 'Christine', 'Gregory', 'Debra', 'Frank', 'Rachel',
  'Alexander', 'Carolyn', 'Raymond', 'Janet', 'Patrick', 'Catherine', 'Jack', 'Maria',
  'Dennis', 'Heather', 'Jerry', 'Diane', 'Tyler', 'Julie', 'Aaron', 'Joyce',
  'Jose', 'Victoria', 'Adam', 'Olivia', 'Henry', 'Kelly', 'Nathan', 'Christina',
  'Douglas', 'Lauren', 'Zachary', 'Joan', 'Peter', 'Evelyn', 'Kyle', 'Judith',
  'Walter', 'Megan', 'Ethan', 'Cheryl', 'Jeremy', 'Andrea', 'Harold', 'Hannah',
  'Keith', 'Martha', 'Christian', 'Jacqueline', 'Roger', 'Frances', 'Noah', 'Gloria',
  'Gerald', 'Ann', 'Terry', 'Virginia', 'Sean', 'Doris', 'Austin', 'Julie',
  'Arthur', 'Teresa', 'Lawrence', 'Kathryn', 'Jesse', 'Judy', 'Dylan', 'Grace',
  'Bryan', 'Alice', 'Joe', 'Jean', 'Jordan', 'Diana', 'Billy', 'Abigail',
  'Bruce', 'Katherine', 'Albert', 'Jane', 'Willie', 'Caroline', 'Gabriel', 'Nicole',
  'Logan', 'Sara', 'Alan', 'Janice', 'Juan', 'Ruth', 'Wayne', 'Beverly',
  'Roy', 'Megan', 'Ralph', 'Amber', 'Eugene', 'Madison', 'Randy', 'Danielle',
  'Vincent', 'Theresa', 'Russell', 'Isabel', 'Louis', 'Kathy', 'Philip', 'Diane',
  'Bobby', 'Lori', 'Johnny', 'Marilyn', 'Bradley', 'Julia', 'Carlos', 'Annie',
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
  'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson',
  'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker',
  'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill',
  'Flores', 'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell',
  'Mitchell', 'Carter', 'Roberts', 'Gomez', 'Phillips', 'Evans', 'Turner', 'Diaz',
  'Parker', 'Cruz', 'Edwards', 'Collins', 'Reyes', 'Stewart', 'Morris', 'Morales',
  'Murphy', 'Cook', 'Rogers', 'Gutierrez', 'Ortiz', 'Morgan', 'Cooper', 'Peterson',
  'Bailey', 'Reed', 'Kelly', 'Howard', 'Ramos', 'Kim', 'Cox', 'Ward',
  'Richardson', 'Watson', 'Brooks', 'Chavez', 'Wood', 'Bennett', 'Gray', 'Mendoza',
  'Ruiz', 'Hughes', 'Price', 'Alvarez', 'Castillo', 'Sanders', 'Patel', 'Myers',
  'Long', 'Ross', 'Foster', 'Jimenez', 'Powell', 'Jenkins', 'Perry', 'Russell',
  'Sullivan', 'Bell', 'Coleman', 'Butler', 'Barnes', 'Fisher', 'Henderson', 'Cole',
  'Herrera', 'Stevens', 'Holmes', 'Kennedy', 'Reynolds', 'Vargas', 'Diaz', 'Richardson',
];

const TITLE_START = [
  'The', 'A', 'An', 'The Secret', 'The Last', 'The First', 'The Ultimate', 'Beyond',
  'Into', 'Through', 'Under', 'Over', 'Before', 'After', 'Between', 'Without',
  'Inside', 'Outside', 'Lost', 'Found', 'Hidden', 'Forgotten', 'Eternal',
  'Infinite', 'Broken', 'Whole', 'Silent', 'Loud', 'Bright', 'Dark', 'Wild',
  'Tamed', 'Free', 'Bound', 'Open', 'Closed', 'Near', 'Far', 'High', 'Low',
];

const TITLE_MIDDLE = [
  'Journey', 'Path', 'Road', 'Way', 'Dream', 'Hope', 'Light', 'Shadow', 'Storm',
  'Flame', 'Water', 'Earth', 'Air', 'Fire', 'Time', 'Space', 'Life', 'Death',
  'Love', 'War', 'Peace', 'Truth', 'Lies', 'Secret', 'Mystery', 'Wonder',
  'Adventure', 'Quest', 'Mission', 'Destiny', 'Fate', 'Chance', 'Luck', 'Fortune',
  'Spirit', 'Soul', 'Heart', 'Mind', 'Body', 'Voice', 'Song', 'Story', 'Tale',
  'Legend', 'Myth', 'Magic', 'Power', 'Strength', 'Courage', 'Wisdom', 'Knowledge',
  'Beauty', 'Grace', 'Honor', 'Glory', 'Victory', 'Defeat', 'Rise', 'Fall',
  'Beginning', 'End', 'Middle', 'Edge', 'Center', 'Core', 'Surface', 'Depth',
];

const TITLE_END = [
  'Forever', 'Tomorrow', 'Yesterday', 'Today', 'Always', 'Never', 'Sometimes',
  'Awakening', 'Dawn', 'Dusk', 'Twilight', 'Midnight', 'Sunrise', 'Sunset',
  'Seasons', 'Years', 'Days', 'Nights', 'Moments', 'Hours', 'Minutes', 'Seconds',
  'Echoes', 'Shadows', 'Reflections', 'Memories', 'Dreams', 'Visions', 'Whispers',
  'Cries', 'Laughter', 'Tears', 'Smiles', 'Songs', 'Stories', 'Tales', 'Legends',
  'Chronicles', 'Adventures', 'Journeys', 'Quests', 'Paths', 'Roads', 'Ways',
  'Gardens', 'Forests', 'Mountains', 'Valleys', 'Rivers', 'Oceans', 'Skies', 'Stars',
  'Kingdoms', 'Empires', 'Cities', 'Villages', 'Worlds', 'Universes', 'Dimensions',
];

const UNSPLASH_IMAGES = [
  'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1589998059171-988d887df646?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1474631245212-32dc3c8310c6?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1551269901-5c5e14c25df7?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1531988042231-d39a9cc12a9a?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1587876931567-564ce588bfbd?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1509266272358-7701da638078?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1603513492128-ba7bc9b3e143?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1491841550275-ad7854e35ca6?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1519638399535-1b036603ac77?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1448375240586-882707db888b?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1474932430478-4007374efbbe?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1528901166007-3784c7dd3653?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1505664194779-8beaceb93744?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1519638399535-1b036603ac77?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1495640388908-05fa85288e61?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1587876931567-564ce588bfbd?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1491841550275-ad7854e35ca6?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?w=400&h=600&fit=crop',
];

function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomPrice(): number {
  return Number((Math.random() * (99.99 - 9.99) + 9.99).toFixed(2));
}

function getRandomStock(): number {
  return Math.floor(Math.random() * 100) + 1;
}

function generateRandomBook(index: number) {
  const firstName = getRandomItem(FIRST_NAMES);
  const lastName = getRandomItem(LAST_NAMES);
  const title = `${getRandomItem(TITLE_START)} ${getRandomItem(TITLE_MIDDLE)} ${getRandomItem(TITLE_END)}`;
  
  const middle1 = getRandomItem(TITLE_MIDDLE).toLowerCase();
  const middle2 = getRandomItem(TITLE_MIDDLE).toLowerCase();
  const end = getRandomItem(TITLE_END).toLowerCase();
  
  return {
    title,
    author: `${firstName} ${lastName}`,
    description: `An extraordinary ${middle1} that explores depths of ${middle2}. This captivating work takes readers on a journey through ${middle1} and ${end}.`,
    isbn: `978${String(index + 1000000).padStart(10, '0')}`,
    price: getRandomPrice(),
    stock_quantity: getRandomStock(),
    cover_image: getRandomItem(UNSPLASH_IMAGES),
  };
}

function getRandomCategories(categoryNames: string[], count: number): string[] {
  const shuffled = [...categoryNames].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

const USERS = [
  {
    email: 'admin@bookstore.com',
    password: 'admin123456',
    full_name: 'Admin User',
    role: 'admin',
  },
  {
    email: 'user@bookstore.com',
    password: 'user123456',
    full_name: 'Regular User',
    role: 'user',
  },
  {
    email: 'john@example.com',
    password: 'password123',
    full_name: 'John Doe',
    role: 'user',
  },
];

async function main() {
  console.log('Seeding database...');

  // Delete existing data in reverse dependency order
  await prisma.bookCategory.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.orderStatusHistory.deleteMany();
  await prisma.review.deleteMany();
  await prisma.order.deleteMany();
  await prisma.book.deleteMany();
  await prisma.category.deleteMany();
  await prisma.tokenBlacklist.deleteMany();
  await prisma.user.deleteMany();

  console.log('Cleared existing data.');

  // Create categories
  const categoryMap: Record<string, number> = {};

  for (const cat of CATEGORIES) {
    const created = await prisma.category.create({
      data: {
        name: cat.name,
        description: cat.description,
      },
    });
    categoryMap[created.name] = created.id;
  }

  console.log(`Created ${CATEGORIES.length} categories.`);

  const categoryNames = CATEGORIES.map(c => c.name);
  const TOTAL_BOOKS = 1000;
  const BATCH_SIZE = 100;

  console.log(`Creating ${TOTAL_BOOKS} books...`);

  for (let i = 0; i < TOTAL_BOOKS; i += BATCH_SIZE) {
    const batch: Array<{ book: ReturnType<typeof generateRandomBook>, categories: string[] }> = [];
    const batchSize = Math.min(BATCH_SIZE, TOTAL_BOOKS - i);

    for (let j = 0; j < batchSize; j++) {
      const bookIndex = i + j;
      const bookData = generateRandomBook(bookIndex);
      const categories = getRandomCategories(categoryNames, Math.floor(Math.random() * 3) + 1);

      batch.push({
        book: bookData,
        categories,
      });
    }

    for (const { book, categories } of batch) {
      try {
        const createdBook = await prisma.book.create({
          data: {
            title: book.title,
            author: book.author,
            description: book.description,
            isbn: book.isbn,
            price: book.price,
            stock_quantity: book.stock_quantity,
            cover_image: book.cover_image,
          },
        });

        for (const categoryName of categories) {
          const categoryId = categoryMap[categoryName];
          if (categoryId) {
            await prisma.bookCategory.create({
              data: {
                book_id: createdBook.id,
                category_id: categoryId,
              },
            });
          }
        }
      } catch (error) {
        console.error('Error creating book:', book.title, error);
      }
    }

    console.log(`Progress: ${Math.min(i + batchSize, TOTAL_BOOKS)}/${TOTAL_BOOKS} books created`);
  }

  console.log(`Created ${TOTAL_BOOKS} books with category associations.`);

  // Create users with hashed passwords
  for (const userData of USERS) {
    const hashedPassword = bcryptjs.hashSync(userData.password, 10);
    await prisma.user.create({
      data: {
        email: userData.email,
        hashed_password: hashedPassword,
        full_name: userData.full_name,
        role: userData.role,
      },
    });
  }

  console.log(`Created ${USERS.length} users.`);

  console.log('\nSeeding completed successfully!');
  console.log('\nTest credentials:');
  console.log('  Admin: admin@bookstore.com / admin123456');
  console.log('  User:  user@bookstore.com / user123456');
  console.log('  John:  john@example.com / password123');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
