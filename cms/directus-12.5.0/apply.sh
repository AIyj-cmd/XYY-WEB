#!/usr/bin/env bash
set -euo pipefail

target=${1:?usage: apply.sh /absolute/path/to/directus-12.5.0}
bundle_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)

test -f "$target/directus/package.json" || { echo "refuse: missing target directus/package.json" >&2; exit 2; }
test -f "$target/app/package.json" || { echo "refuse: missing target app/package.json" >&2; exit 2; }
core_version=$(node -p "require(process.argv[1]).version" "$target/directus/package.json")
app_version=$(node -p "require(process.argv[1]).version" "$target/app/package.json")
test "$core_version" = '12.5.0' || { echo "refuse: expected Directus Core 12.5.0, got $core_version" >&2; exit 2; }
test "$app_version" = '18.1.0' || { echo "refuse: expected Directus App 18.1.0, got $app_version" >&2; exit 2; }

check_file() {
	local expected=$1 file=$2 actual
	actual=$(sha256sum "$target/$file" | awk '{print $1}')
	test "$actual" = "$expected" || { echo "refuse: preimage mismatch $file" >&2; exit 2; }
}

check_file 2e145ce0c4dfc80d10490e031d6ca7e174747cb5e41079d443180e6adfdbf9b1 app/src/interfaces/input-rich-text-html/input-rich-text-html.vue
check_file 52c059a43df2d9adc0b9441ca4d3daa266a10671271b6e99c5d0b8ac55ee5b85 app/src/interfaces/input-rich-text-html/composables/use-image.ts
check_file 1667faef3b921f14345aad0f7a6fcc8e13cb5fe2342f619369971e958835abbe app/src/interfaces/input-rich-text-html/drawers/image-drawer.vue
check_file ca1e3c058026a99e7fd980ce16dc64e4a2a5fe6e7bd4a1b093d5728a94ce9f04 app/src/interfaces/input-rich-text-html/composables/use-image.test.ts

patch_hash=$(sha256sum "$bundle_dir/xyy-20261027-03-image-editor.patch" | awk '{print $1}')
test "$patch_hash" = 52a7bbb8ba1cefe069e8999044d1a6ac258ed36b1e5908d80b80c5f495e0af90 || {
	echo 'refuse: bundle patch checksum mismatch' >&2
	exit 2
}

test ! -e "$target/app/src/interfaces/input-rich-text-html/toolbar/menus/image-bubble-menu.vue" || {
	echo 'refuse: target already contains image-bubble-menu.vue' >&2
	exit 2
}
test ! -e "$target/app/src/interfaces/input-rich-text-html/drawers/image-drawer.test.ts" || {
	echo 'refuse: target already contains image-drawer.test.ts' >&2
	exit 2
}
test ! -e "$target/app/src/interfaces/input-rich-text-html/toolbar/menus/image-bubble-menu.test.ts" || { echo 'refuse: target already contains image-bubble-menu.test.ts' >&2; exit 2; }
test ! -e "$target/app/src/interfaces/input-rich-text-html/document-identity.test.ts" || { echo 'refuse: target already contains document-identity.test.ts' >&2; exit 2; }

patch --dry-run --batch --forward -p1 -d "$target" < "$bundle_dir/xyy-20261027-03-image-editor.patch"
patch --batch --forward -p1 -d "$target" < "$bundle_dir/xyy-20261027-03-image-editor.patch"

check_file 5c60fe2f724b39b21a1e24440faf2b0e8749d13600ed531b050f6bbd177005e9 app/src/interfaces/input-rich-text-html/input-rich-text-html.vue
check_file 5a8b665f3919d2df0d9244d795b1ffdfe8320b8305d68fddecee82182a2046cd app/src/interfaces/input-rich-text-html/composables/use-image.ts
check_file 2207ce323e320a970fb844f1150e7989b55aea3cd5013c2da73792aaa9a760b4 app/src/interfaces/input-rich-text-html/drawers/image-drawer.vue
check_file efcaa8692a74b38667a4f7d15d20e5b4a29fe265917b479d2785495c98c473a1 app/src/interfaces/input-rich-text-html/composables/use-image.test.ts
check_file ad2598ef5d4294f7e22f68055776cf2d2c44f9d1f7da8e923c249f6e85ee18c3 app/src/interfaces/input-rich-text-html/toolbar/menus/image-bubble-menu.vue
check_file 270215f3fd708dc582f80b6e6e1bcad2faa7ad1b32530763b6049343f08640e1 app/src/interfaces/input-rich-text-html/drawers/image-drawer.test.ts
check_file be413d13a9350ee01a623835bbfbca572d49416339f47ca3f2d57d5016b3949f app/src/interfaces/input-rich-text-html/toolbar/menus/image-bubble-menu.test.ts
check_file f578ea42ab309e5e16ad1c26cf920e7bf7d6db50702035827038ad0fc64378db app/src/interfaces/input-rich-text-html/document-identity.test.ts
echo 'applied: XYY-20261027-03 Directus 12.5.0 image editor patch'
