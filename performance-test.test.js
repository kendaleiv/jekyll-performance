var assert = require('node:assert/strict');
var fs = require('node:fs');
var os = require('node:os');
var path = require('node:path');
var spawnSync = require('node:child_process').spawnSync;
var test = require('node:test');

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
