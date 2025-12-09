git reset HEAD~1
rm ./backport.sh
git cherry-pick 85ab85b6cf1ae5371ad87ce661aaa6a2ca208506
echo 'Resolve conflicts and force push this branch.\n\nTo backport translations run: bin/i18n/merge-translations <release-branch>'
