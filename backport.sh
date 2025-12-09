git reset HEAD~1
rm ./backport.sh
git cherry-pick 002b049e115dff9f6374e874cd5f495d68a959de
echo 'Resolve conflicts and force push this branch.\n\nTo backport translations run: bin/i18n/merge-translations <release-branch>'
