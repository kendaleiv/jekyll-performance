var shell = require('shelljs');
var isSilent = shell.config.silent;
var template = shell.cat('post-to-duplicate.md').toString();
var body = template.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '').trim();
var postCounts = [1, 10, 100, 1000, 5000, 10000];
var contentLengths = [
  { name: 'short', repetitions: 25 },
  { name: 'medium', repetitions: 125 },
  { name: 'long', repetitions: 1250 }
];

cleanup();

contentLengths.forEach(function (contentLength) {
  var content = template + ('\n\n' + body).repeat(contentLength.repetitions - 1);

  postCounts.forEach(function (numberOfPosts) {
    run(numberOfPosts, contentLength.name, content);
  });
});

function run(numberOfPosts, contentLength, content) {
  console.log();
  console.log('--------------------------------------------------');
  console.log('Performance test: ' + numberOfPosts + ' posts (' + contentLength + ' content)');
  console.log('--------------------------------------------------');

  for (var i = 0; i < numberOfPosts; i++) {
    shell
      .ShellString(content)
      .to('_posts/2016-01-01-post-' + (i + 1) + '.md');
  }

  var result = shell.exec('bundle exec jekyll build');
  cleanup();

  if (result.code !== 0) {
    console.error('Jekyll build failed for ' + numberOfPosts + ' posts (' + contentLength + ' content).');
    process.exit(result.code);
  }
}

function cleanup() {
  shell.config.silent = true;

  shell.rm('_posts/*.md');
  shell.rm('-rf', '_site');

  shell.config.silent = isSilent;
}
