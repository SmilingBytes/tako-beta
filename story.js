// The story of the demo: a made-up bookshop, its tasks, and what each agent says and does on them.
// Everything here is invented. No AI runs on this page.
'use strict';

// role: what it can do in a workflow. rank: the lower one is picked first, and stands higher in the team. own: its CLI, empty for Auto.
const AGENTS = [
  ['writer', 'Writer', '#8b4df0', 'write', 1, 'Writes tasks'], ['lead', 'Lead', '#e5303f', 'lead', 1, 'Leads the task'], ['developer', 'Developer', '#3b8df0', 'build', 2, 'Builds it'], ['tester', 'Tester', '#6fdc3a', 'test', 2, 'Proves it works'], ['reviewer', 'Reviewer', '#c07038', 'review', 2, 'Reviews the change'],
  ['analyst', 'Analyst', '#4cc0f5', 'write', 1, 'Clarifies goals'],
].map(([id, name, col, role, rank, title, own]) => makeAgent({ id, name, col, role, rank, title, own: own || '', built: own === undefined, rules: RULES[id], live: 2 }));
function makeAgent(a) { return Object.defineProperty({ pic: a.id, off: false, tells: false, set: {}, ...a }, 'cli', { get() { return this.own || CFG.cli; } }); }
const WORKSPACES = { api: 'API', web: 'Web' };

const pyTests = (n, bad) => bad
  ? ['.'.repeat(n - 1) + 'F', bad, `Ran ${n} tests in 0.001s`, 'FAILED (failures=1)']
  : ['.'.repeat(n), '-'.repeat(34), `Ran ${n} tests in 0.001s`, 'OK'];
const jsTests = names => [...names.map(t => '✔ ' + t), `ℹ tests ${names.length}`, `ℹ pass ${names.length}`];

/* What changes in each workspace of a task, in short. stageScript() in sim.js turns it into the steps of each stage.
   read, find, plan: Analyze and Plan. code: [file, first line, diff]. proof: the test that goes with it. tests: what "make test" prints.
   saw: what the tester says. look: what the reviewer says. */
const WORK = {
  discount: {
    api: {
      read: ['shop/cart.py', 15], find: 'Found it: the discount comes off **twice**, once per line in `line_total` and once more in `total`.', plan: 'Drop the discount from line_total and keep it in total.',
      code: ['shop/cart.py', 11, ['-def line_total(line: Line, discount: float) -> int:', '-    return round(line.price_cents * line.copies * (1 - discount))', '+def line_total(line: Line) -> int:', '+    return line.price_cents * line.copies', ' ', '-    subtotal = sum(line_total(line, discount) for line in lines)', '+    subtotal = sum(line_total(line) for line in lines)']],
      proof: ['tests/test_cart.py', 12, ['+', '+    def test_discount_counts_once(self):', '+        self.assertEqual(total([Line("Dune", 1000, 2)], discount=0.1), 1800)']],
      tests: pyTests(4), commit: 'Take the discount off once', built: 'The discount comes off the sum only. 10% off 20.00 is 18.00.',
      saw: '10% off a cart of 20.00 is 18.00 now, and a cart without a discount costs the same as before.', look: 'The fix is where the bug was, and the new test fails without it.',
    },
  },
  csv: {
    api: {
      read: ['shop/orders.py', 19], grep: ['grep -rn "csv" shop | head', ['(No content)']],
      find: '`placed_on` already gives the orders of one day, one at a time. The export can write each row as it comes, so a busy day stays small in memory.',
      plan: 'A new module writes the header and one row per order to any open file.',
      code: ['shop/export.py', 1, ['+import csv', '+', '+COLUMNS = ("Order", "Date", "Customer", "Total")', '+', '+def write(orders, out) -> None:', '+    """One row per order, written as it comes."""', '+    rows = csv.writer(out, lineterminator="\\n")', '+    rows.writerow(COLUMNS)', '+    for order in orders:', '+        total = f"{order.total_cents / 100:.2f}"', '+        rows.writerow((order.id, order.placed, order.customer, total))']],
      proof: ['tests/test_export.py', 8, ['+class Export(unittest.TestCase):', '+    def test_an_empty_day_is_the_header_alone(self):', '+        self.assertEqual(written([]), ["Order,Date,Customer,Total"])']],
      tests: pyTests(5), commit: "Write a day's orders as CSV",
      built: 'shop/export.py writes a day as CSV, one row at a time. Names with a comma are quoted.',
      saw: 'Names with quotes and line breaks in them come out right too.', look: 'Small and easy to read. `csv` does the quoting, so there is nothing to get wrong by hand.',
    },
    web: {
      read: ['src/orders.js', 11], find: 'The toolbar knows the day that is open, so a plain link beside the date is enough.',
      plan: 'A link that looks like a button, with the open day in its address.',
      code: ['src/orders.js', 6, ['       <input type="date" name="day" value="${day}">', '+      <a class="button" href="/orders/export?day=${day}" download>Export</a>']],
      proof: ['test/orders.test.js', 9, ['+test("export downloads the open day", () => {', '+  assert.match(toolbar("2026-05-02"),', '+    /href="\\/orders\\/export\\?day=2026-05-02" download/);', '+});']],
      tests: jsTests(['a row has the title and the author', 'the toolbar keeps the day', 'export downloads the open day']), commit: 'Add an Export button for the open day',
      built: 'The orders page has an Export button. It downloads the day that is open.',
      saw: 'The button keeps the day after a reload, and it works with the keyboard.', look: 'One line of markup and no script. The test checks the address that matters.',
    },
  },
  lock: {
    api: {
      read: ['shop/auth.py', 17], find: 'The account has to remember wrong tries, and until when it is locked.', plan: 'Count wrong tries on the account. At five, lock it for ten minutes.',
      code: ['shop/auth.py', 21, ['+    if account.locked_until and now < account.locked_until:', '+        raise Locked(account.email)', '     if password_hash != account.password_hash:', '+        account.wrong_tries += 1', '+        if account.wrong_tries >= TRIES:', '+            account.locked_until = now + LOCKED_FOR', '         raise WrongPassword(account.email)', '+    account.wrong_tries = 0']],
      proof: ['tests/test_auth.py', 20, ['+    def test_the_sixth_try_is_refused_for_ten_minutes(self):', '+        self.wrong(5)', '+        with self.assertRaises(Locked):', '+            sign_in(self.ana, "a1", NOON + timedelta(minutes=9))']],
      tests: pyTests(6), commit: 'Lock sign-in after five wrong passwords', built: 'Five wrong passwords lock the account for ten minutes. A good sign-in starts the count again.',
      saw: 'The sixth try is refused even with the right password, and ten minutes later it works.', look: '',
    },
  },
  author: {
    api: {
      read: ['shop/books.py', 13], grep: ['grep -rn "search(" shop tests', ['shop/books.py:12:def search(books, words) -> list[Book]:']],
      find: '`search` looks at titles only. An author can match many books, so the list needs a steady order.', plan: 'Match the words against title and author, and sort by title.',
      code: ['shop/books.py', 13, ['     words = words.casefold()', '-    return [b for b in books if words in b.title.casefold()]', '+    found = [b for b in books if words in f"{b.title} {b.author}".casefold()]', '+    return sorted(found, key=lambda b: b.title)']],
      proof: ['tests/test_books.py', 14, ['+    def test_an_author_finds_their_books(self):', '+        self.assertEqual(titles(search(BOOKS, "le guin")),', '+            ["The Dispossessed", "The Left Hand of Darkness"])']],
      tests: pyTests(7), commit: 'Search books by author too', built: 'A search looks at title and author, and the list is sorted by title.',
      saw: '"le guin" finds her books, and "dune" still finds Dune.', look: 'The change is one function, and the order is now the same every time.',
    },
    web: {
      read: ['src/search.js', 14], find: 'The search box says "Search titles", and a result shows no author.', plan: 'Change the hint, and show the author in each result.',
      code: ['src/search.js', 4, ['-  <input type="search" placeholder="Search titles">', '+  <input type="search" placeholder="Search titles and authors">']],
      proof: ['test/search.test.js', 11, ['+test("a result shows the author", () => {', '+  assert.match(result(DUNE), /Frank Herbert/);', '+});']],
      tests: jsTests(['a row has the title and the author', 'the toolbar keeps the day', 'a result shows the author']), commit: 'Say that the search finds authors', built: 'The box says that it finds authors, and each result shows one.',
      saw: 'The hint fits on a narrow screen, and a screen reader reads it.', look: 'Clear words, and nothing else moved.',
    },
  },
  fast: {
    api: {
      read: ['shop/books.py', 13], grep: ['python3 -m timeit -s "from shop import books" "books.page(1)"', ['1 loop, best of 5: 2.9 sec per loop']],
      find: 'Every search walks the whole list, and the page then sorts all 20,000 books to show 50.', plan: 'Keep the books sorted once, and cut the page out of that.',
      code: ['shop/books.py', 22, ['-def page(number: int) -> list[Book]:', '-    return sorted(load(), key=title)[start(number):][:SIZE]', '+@cache', '+def by_title() -> tuple[Book, ...]:', '+    return tuple(sorted(load(), key=title))', '+', '+def page(number: int) -> list[Book]:', '+    return list(by_title()[start(number):][:SIZE])']],
      proof: ['tests/test_books.py', 24, ['+    def test_a_page_has_fifty_books_in_order(self):', '+        self.assertEqual(len(page(1)), 50)']],
      tests: pyTests(7), commit: 'Sort the book list once', built: 'The first page takes 0.04 seconds in place of 2.9.',
      saw: 'The first page opens in 0.04 seconds with 20,000 books.', look: 'The cache is cleared when a book changes, which was my one worry.',
    },
  },
  dark: {
    web: {
      read: ['src/theme.css', 31], grep: ['git ls-files src', ['src/books.js', 'src/orders.js', 'src/search.js', 'src/theme.css']],
      find: 'All colours are in one file already, so a dark set beside them covers every page.', plan: 'Name the colours, then give each name a dark value.',
      code: ['src/theme.css', 2, ['-body { background: #fff; color: #222; }', '+:root { color-scheme: light dark; }', '+body {', '+  background: light-dark(#fff, #17181c);', '+  color: light-dark(#222, #ececf0);', '+}']],
      proof: ['test/theme.test.js', 3, ['+test("text is easy to read in dark", () => {', '+  assert.ok(contrast("#ececf0", "#17181c") > 7);', '+});']],
      tests: jsTests(['a row has the title and the author', 'the toolbar keeps the day', 'text is easy to read in dark']), commit: 'Add a dark theme', built: 'Every page follows the dark setting of the computer.',
      saw: 'I read all six pages in dark. The sale badge was too dim, and that is fixed.', look: 'Every colour has a name now, so the next theme is easy.',
    },
  },
  receipt: {
    api: {
      read: ['shop/orders.py', 24], find: 'An order is paid in one place, so the receipt can go out right there.', plan: 'Write the receipt as plain text, and send it after the payment is saved.',
      code: ['shop/receipt.py', 1, ['+SENDER = "orders@bookshop.example"', '+', '+def receipt(order) -> Message:', '+    """What the customer paid, line by line."""', '+    return Message(SENDER, order.email, f"Your order {order.id}", body(order))']],
      proof: ['tests/test_receipt.py', 6, ['+    def test_a_receipt_has_the_total(self):', '+        self.assertIn("24.90", receipt(ORDER).text)']],
      tests: pyTests(8), commit: 'Email a receipt after payment', built: 'Every paid order sends a receipt with its lines and the total.',
      saw: 'A failed mail does not stop the order, and it is tried again.', look: 'The mail goes out after the payment is saved, which is the right order.',
    },
  },
  hours: {
    web: {
      read: ['src/contact.js', 9], find: 'The contact page has the address but no hours.', plan: 'A short table under the address, with today in bold.',
      code: ['src/contact.js', 7, ['+  <table class="hours">', '+    ${days.map(d => `<tr><th>${d.name}<td>${d.open}`).join("")}', '+  </table>']],
      proof: ['test/contact.test.js', 4, ['+test("sunday says closed", () => {', '+  assert.match(contact(), /Sunday<td>Closed/);', '+});']],
      tests: jsTests(['a row has the title and the author', 'the toolbar keeps the day', 'sunday says closed']), commit: 'Show the opening hours', built: 'The contact page shows the hours, with today in bold.',
      saw: 'Today is right just after midnight too.', look: 'Simple, and the days are easy to change.',
    },
  },
  isbn: {
    api: {
      read: ['shop/books.py', 15], find: 'An ISBN is written with and without hyphens, so both have to match.', plan: 'Take the hyphens out of both sides before comparing.',
      code: ['shop/books.py', 9, ['+def same_isbn(a: str, b: str) -> bool:', '+    return a.replace("-", "") == b.replace("-", "")']],
      proof: ['tests/test_books.py', 31, ['+    def test_an_isbn_with_hyphens_finds_the_book(self):', '+        self.assertEqual(titles(search(BOOKS, "978-0-441-01359-3")), ["Dune"])']],
      tests: pyTests(8), commit: 'Find a book by its ISBN', built: 'A search for an ISBN finds that book, with or without hyphens.',
      saw: 'Old ten-digit numbers work too.', look: 'Good. The helper has a name that says what it does.',
    },
  },
  later: {
    api: {
      read: ['shop/cart.py', 18], find: 'The cart keeps lines only. Books for later need a list of their own.', plan: 'A second list on the cart, and two small functions to move a line.',
      code: ['shop/cart.py', 24, ['+def save_for_later(cart: Cart, line: Line) -> None:', '+    cart.lines.remove(line)', '+    cart.later.append(line)']],
      proof: ['tests/test_cart.py', 20, ['+    def test_a_saved_book_costs_nothing(self):', '+        self.assertEqual(total(after_saving(DUNE)), 0)']],
      tests: pyTests(7), commit: 'Keep books for later', built: 'A line moves between the cart and the list for later.', saw: 'A saved book no longer counts in the total.', look: 'Clear names, and both ways are tested.',
    },
    web: {
      read: ['src/cart.js', 16], find: 'Each line has one button. There is room for a second one.', plan: 'A "Save for later" button, and the list under the cart.',
      code: ['src/cart.js', 12, ['+    <button name="later" value="${line.id}">Save for later</button>']],
      proof: ['test/cart.test.js', 8, ['+test("a line can be saved for later", () => {', '+  assert.match(row(DUNE), /Save for later/);', '+});']],
      tests: jsTests(['a row has the title and the author', 'the toolbar keeps the day', 'a line can be saved for later']), commit: 'Add Save for later to the cart', built: 'Each line has a Save for later button.', saw: 'The focus stays in the list after a line moves.', look: 'Good, and the words match the rest of the shop.',
    },
  },
  returns: {
    web: {
      read: ['src/help.js', 7], find: 'The help page has no word about returns.', plan: 'Four short steps, in the words customers use.',
      code: ['src/help.js', 5, ['+  <h2>Send a book back</h2>', '+  <ol>${steps.map(s => `<li>${s}`).join("")}</ol>']],
      proof: ['test/help.test.js', 3, ['+test("the help page says how to send a book back", () => {', '+  assert.match(help(), /Send a book back/);', '+});']],
      tests: jsTests(['a row has the title and the author', 'the toolbar keeps the day', 'the help page says how to send a book back']), commit: 'Write the returns guide', built: 'The help page says how to send a book back, in four steps.', saw: 'I followed the steps word for word, and they work.', look: 'Short and friendly. Nothing to add.',
    },
  },
  stock: {
    api: {
      read: ['shop/stock.py', 12], find: 'Stock changes in one function, so that is where readers can be told.', plan: 'Keep who asked, and tell them once when the count leaves zero.',
      code: ['shop/stock.py', 14, ['     before, book.copies = book.copies, copies', '+    if before == 0 and copies > 0:', '+        tell(waiting.pop(book.isbn, ()), book)']],
      proof: ['tests/test_stock.py', 9, ['+    def test_a_reader_is_told_once(self):', '+        restock(DUNE, 3); restock(DUNE, 5)', '+        self.assertEqual(len(SENT), 1)']],
      tests: pyTests(8), commit: 'Tell readers when a book is back', built: 'Readers who asked get one mail when a book is back.', saw: 'Two deliveries on one day send one mail, not two.', look: 'The list is emptied before the mails go out, so nobody hears twice.',
    },
  },
  small: {
    web: {
      read: ['src/books.js', 12], find: 'The change is small and stays in one file with its test.', plan: 'Change the function, then its test.',
      code: ['src/books.js', 5, ['-  return rows.join("");', '+  return rows.length ? rows.join("") : EMPTY;']],
      proof: ['test/books.test.js', 12, ['+test("an empty list says so", () => {', '+  assert.equal(list([]), EMPTY);', '+});']],
      tests: jsTests(['a row has the title and the author', 'the toolbar keeps the day', 'an empty list says so']), commit: 'Say when there is nothing to show', built: 'Done, in one file.', saw: 'Every criterion holds, and the edges too.', look: 'Small, clear and tested. Good to merge.',
    },
  },
  // The task that "See how it works" hands in.
  gift: {
    words: ['Customers can add a short note to a gift, and it is printed with the order.', ['A note of up to 200 letters is kept with the order.', 'The cart page has a field for it.']],
    api: {
      read: ['shop/orders.py', 24], find: 'An order is made in one place, so the note can be kept right there.', plan: 'One field on the order, cut at 200 letters, and the note in the printed order.',
      code: ['shop/orders.py', 31, ['-def place(cart: Cart) -> Order:', '-    return Order(cart.lines)', '+def place(cart: Cart, note: str = "") -> Order:', '+    return Order(cart.lines, note=note.strip()[:NOTE_MAX])']],
      proof: ['tests/test_orders.py', 22, ['+    def test_a_gift_note_is_kept(self):', '+        self.assertEqual(place(CART, " For Jo ").note, "For Jo")']],
      tests: pyTests(8), commit: 'Keep a gift note with the order', built: 'The order keeps the note and prints it, up to 200 letters.', saw: 'Empty, very long and multi-line notes all print well.', look: 'Small and clear, and the limit has a name.',
    },
    web: {
      read: ['src/cart.js', 16], find: 'The cart form has room for one more field above the button.', plan: 'A short text field with its limit, sent with the order.',
      code: ['src/cart.js', 27, ['+  <label>Gift note', '+    <textarea name="note" maxlength="200" rows="2"></textarea>', '+  </label>']],
      proof: ['test/cart.test.js', 8, ['+test("the cart has a field for a gift note", () => {', '+  assert.match(cart(), /name="note" maxlength="200"/);', '+});']],
      tests: jsTests(['a row has the title and the author', 'the toolbar keeps the day', 'the cart has a field for a gift note']), commit: 'Add a gift note to the cart', built: 'The cart has a gift note field, and it goes along with the order.', saw: 'The field works with the keyboard and on a narrow screen.', look: 'It reads like the rest of the form. Good to merge.',
    },
  },
  // A task that the visitor hands in.
  yours: {
    web: {
      read: ['src/app.js', 24], find: 'I read your request. In the real app I would now look through your own code.', plan: 'Small steps, each with a test. You can change the plan before anyone builds.',
      code: ['src/app.js', 18, ['+// In the real app, your change is here.', '+// This page only plays the part.']],
      proof: ['test/app.test.js', 6, ['+test("does what you asked for", () => {', '+  assert.ok(yourRequest());', '+});']],
      tests: jsTests(['a row has the title and the author', 'the toolbar keeps the day', 'does what you asked for']), commit: 'Do what was asked', built: 'Built and committed on its own branch. Your main branch has not moved.',
      saw: 'I tried it against each line of your request.', look: 'It does what you asked and nothing else. Over to you.',
    },
  },
};

const DONE = ['Show the author under each title', 'Sign in with the keyboard alone', 'Round prices the same way everywhere', 'Keep a cart for thirty days', 'Show when an order arrives', 'Stop the search box from losing focus', 'Sell gift cards', 'Ask before emptying the cart', 'Print an order on one page', 'Sort books by price', 'Fix the time zone of order dates', 'Remember the last address', 'Show how many copies are left'];
const DONE_DAYS = [0, 6, 6, 5, 4, 4, 4, 3, 3, 2, 2, 1, 1];

// key, title, type, priority, work, workspaces, goal, criteria, more
const TASKS = [
  [14, 'Count the discount once', 'bug', 1, 'discount', ['api'], 'The cart takes a discount off the price once.', ['10% off a cart of 20.00 is 18.00.', 'A cart without a discount costs what it did before.']],
  [15, 'Lock sign-in after five wrong passwords', 'feature', 1, 'lock', ['api'], 'Nobody can guess a password by trying again and again.', ['The sixth try is refused for ten minutes, even with the right password.', 'A good sign-in starts the count again.']],
  [16, "Export a day's orders as CSV", 'feature', 1, 'csv', ['api', 'web'], 'A button on the orders page downloads the day as a file.', ['The file has a header row and one row per order.', 'The button downloads the day that is open.']],
  [17, 'Find books by their author', 'feature', 2, 'author', ['api', 'web'], 'Searching for an author finds their books.', ['"le guin" finds her books.', 'A title still finds the book.']],
  [18, 'Email a receipt after payment', 'feature', 2, 'receipt', ['api'], 'A customer gets a receipt for every paid order.', ['The receipt has every line and the total.', 'A failed mail does not stop the order.']],
  [19, 'Open the book list in under a second', 'change', 3, 'fast', ['api'], 'The book list opens fast with 20,000 books.', ['The first page shows in under a second.']],
  [20, 'A dark theme for the shop', 'feature', 4, 'dark', ['web'], 'The pages follow the dark setting of the computer.', ['Every page reads well in dark.']],
  [21, 'Save books for later', 'feature', 3, 'later', ['api', 'web'], 'A reader can keep books to one side.', ['A saved book is not in the total.', 'It can go back into the cart.']],
  [22, 'Write the returns guide', 'change', 4, 'returns', ['web'], 'Customers can read how to send a book back.', ['The help page has the steps.']],
  [23, 'Tell readers when a book is back', 'feature', 2, 'stock', ['api'], 'A reader gets a mail when a book is in stock again.', ['A reader hears once, not for every delivery.']],
  [24, 'Show the opening hours', 'feature', 2, 'hours', ['web'], 'The contact page says when the shop is open.', ['Today stands out.', 'Sunday says closed.']],
  [25, 'Search by ISBN', 'feature', 2, 'isbn', ['api'], 'A search for an ISBN finds that book.', ['It works with and without hyphens.']],
];
// What comes into the queue when it runs dry, so there is always something to watch. Tako merges these by itself.
const LATER = ['Say when a search finds nothing', 'Show an empty wish list kindly', 'Explain an empty order history', 'Say when a shelf is empty', 'Show a word when no book is on sale', 'Say when there are no reviews yet', 'Explain an empty gift list', 'Say when no order arrives today', 'Show a hint in an empty cart', 'Say when an author has one book'].map((t, i) => [t, i % 3 ? 'feature' : 'change', 'small', ['web']]);

const QUESTIONS = {
  email: {
    text: 'Should a customer get an email when their account is locked?',
    why: 'The lock itself is right. But someone else can now lock a customer out on purpose, and the customer should probably hear about it.',
    options: [['Yes: send one', 'back'], ['No: the page is enough', 'go']],
  },
  plan: {
    text: 'Does this plan look right?',
    why: 'You asked to see every step, so nobody builds before you say yes. You can also write what should be different.',
    options: [['Yes: build it', 'go']],
  },
  gate: {
    text: 'Can this go on?',
    why: 'This workflow has a Human Approval stage here, so it waits for your yes.',
    options: [['Yes: go on', 'go']],
  },
  goal: {
    text: 'What matters most here?',
    why: 'You chose “Asks me first”. A short answer is enough, and then the Writer writes the task.',
    options: [['Keep it as small as possible', 'go'], ['Cover the edges too', 'go']],
  },
  task: {
    text: 'Should the team start on this task?',
    why: 'You asked to see every step. Read the goal and the checks on the task, then say yes.',
    options: [['Yes: start', 'go'], ['Keep it in the backlog', 'skip']],
  },
  sender: {
    text: 'Which address should receipts come from? The shop sends no mail yet.',
    why: "Nothing in the project sends mail yet, so the code can't tell who the receipt should come from.",
    options: [['orders@bookshop.example', 'go'], ["The customer's own shop", 'go'], ['Skip it for now', 'go']],
  },
};
