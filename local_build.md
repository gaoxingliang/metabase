Depends on v0.57.5.5. latest code may have bugs(eg can't see dashboards in a collection after upgrade).
# build frontend
## Step 1: requirements
```sh
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
nvm install 22
nvm use 22
nvm install yarn
brew install clojure/tools/clojure
```

## Step 2: Build frontend
```shell
cd to project root dir
# dependency
CYPRESS_INSTALL_BINARY=0 yarn
# build
yarn build-release
```

## Step 3: rebuild the jar
```shell
# run a container
 docker run -d -p 3000:3000 \
  --name metabase \
  metabase/metabase:v0.57.5.5

# copy original jar
docker cp metabase:/app/metabase.jar metabase.jar
# replace changed frontend stuff
cp metabase.jar metabase-rebuild.jar && jar -uf metabase-rebuild.jar -C resources frontend_client

docker cp metabase-rebuild.jar metabase:/app/metabase.jar
docker restart metabase
```

# release it
```shell
docker build -f Dockerfile.local -t edwardg/metabase:v0.57.5.5-local .
docker push edwardg/metabase:v0.57.5.5-local
```



