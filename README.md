# Jekyll Performance

- Clears the contents of the **_posts** and **_site** folders
- Creates posts using the contents of **post-to-duplicate.md** into **_posts** folder
- Runs `bundle exec jekyll build` for 1, 10, 100, 1,000, 5,000, and 10,000 posts at each content length below (18 builds total)
- Clears the contents of the **_posts** and **_site** folders

Stops with a nonzero exit code if a build fails, after cleaning up generated files.

## Post content lengths

| Scenario | Body repetitions | Words per post with the supplied template |
| --- | ---: | ---: |
| Short | 25 | 100 |
| Medium | 125 | 500 |
| Long | 1,250 | 5,000 |

Posts repeat only the Markdown body of **post-to-duplicate.md**, separated
by blank lines; YAML front matter is kept once per post. Editing the template
changes the content used for all scenarios. Each build is labeled with its post
count and content length, and generated files are cleaned up between builds.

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
