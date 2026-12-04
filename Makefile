PORT ?= 5184

.PHONY: run
run: node_modules/.package-lock.json
	npm run dev -- --port $(PORT)

node_modules/.package-lock.json: package.json package-lock.json
	npm ci
