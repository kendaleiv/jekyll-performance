# Jekyll Performance

- Clears the contents of the **_posts** and **_site** folders
- Creates posts using the contents of **post-to-duplicate.md** into **_posts** folder
- Runs `bundle exec jekyll build` for 1, 10, 100, 1,000, 5,000, and 10,000 posts
- Clears the contents of the **_posts** and **_site** folders

Stops with a nonzero exit code if a build fails, after cleaning up generated files.

## Quickstart

- Install [Ruby 3.3 or later](https://www.ruby-lang.org) *(if not already installed)*
- Install [Node.js](https://nodejs.org/en/) *(if not already installed)*
- `cd jekyll-performance`
- `gem install bundler`
- `bundle install`
- `npm install`
- `npm start`

## License

MIT
