var assert = require('node:assert/strict');
var fs = require('node:fs');
var os = require('node:os');
var path = require('node:path');
var spawnSync = require('node:child_process').spawnSync;
var test = require('node:test');

['\n', '\r\n'].forEach(function (newline) {
  test('all post counts use each content length with one front matter block (' + JSON.stringify(newline) + ')', function () {
    var directory = fs.mkdtempSync(path.join(os.tmpdir(), 'jekyll-performance-'));
    var template = ['---', 'layout: post', 'title: Test post', '---', '', 'This is a test.', ''].join(newline);

    try {
      fs.writeFileSync(path.join(directory, 'post-to-duplicate.md'), template);

      var result = spawnSync(process.execPath, ['-e', [
        'var assert = require("node:assert/strict");',
        'var shell = require(' + JSON.stringify(require.resolve('shelljs')) + ');',
        'var template = ' + JSON.stringify(template) + ';',
        'var counts = [1, 10, 100, 1000, 5000, 10000];',
        'var repetitions = [25, 125, 1250];',
        'var builds = 0;',
        'var written = 0;',
        'shell.ShellString = function (content) {',
        '  var expected = template + ("\\n\\nThis is a test.").repeat(repetitions[Math.floor(builds / counts.length)] - 1);',
        '  assert.equal(content, expected);',
        '  return { to: function (file) {',
        '    written++;',
        '    assert.equal(file, "_posts/2016-01-01-post-" + written + ".md");',
        '  } };',
        '};',
        'shell.exec = function (command) {',
        '  assert.equal(command, "bundle exec jekyll build");',
        '  assert.equal(written, counts[builds % counts.length]);',
        '  builds++;',
        '  return { code: 0 };',
        '};',
        'shell.rm = function () { written = 0; };',
        'require(' + JSON.stringify(require.resolve('./performance-test.js')) + ');',
        'assert.equal(builds, 18);',
        'assert.equal(written, 0);'
      ].join('\n')], { cwd: directory, encoding: 'utf8' });

      assert.ifError(result.error);
      assert.equal(result.status, 0, result.stderr);
      var scenarios = ['short', 'medium', 'long'];
      var counts = [1, 10, 100, 1000, 5000, 10000];
      var expectedLabels = scenarios.flatMap(function (scenario) {
        return counts.map(function (count) {
          return 'Performance test: ' + count + ' posts (' + scenario + ' content)';
        });
      });
      assert.deepEqual(result.stdout.match(/Performance test: .+/g), expectedLabels);
    } finally {
      fs.rmSync(directory, { recursive: true, force: true });
    }
  });
});

test('a failed build exits with its status, cleans up, and stops the benchmark', function () {
  var directory = fs.mkdtempSync(path.join(os.tmpdir(), 'jekyll-performance-'));

  try {
    fs.mkdirSync(path.join(directory, '_posts'));
    fs.mkdirSync(path.join(directory, '_site'));
    fs.writeFileSync(path.join(directory, '_site', 'index.html'), 'old output');
    fs.writeFileSync(path.join(directory, 'post-to-duplicate.md'), 'test post');

    var result = spawnSync(process.execPath, ['-e', [
      'var shell = require(' + JSON.stringify(require.resolve('shelljs')) + ');',
      'shell.exec = function () { return { code: 23 }; };',
      'require(' + JSON.stringify(require.resolve('./performance-test.js')) + ');'
    ].join('\n')], { cwd: directory, encoding: 'utf8' });

    assert.ifError(result.error);
    assert.equal(result.status, 23);
    assert.match(result.stderr, /Jekyll build failed for 1 posts/);
    assert.equal((result.stdout.match(/Performance test:/g) || []).length, 1);
    assert.deepEqual(fs.readdirSync(path.join(directory, '_posts')), []);
    assert.equal(fs.existsSync(path.join(directory, '_site')), false);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
