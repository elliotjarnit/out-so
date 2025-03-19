<script setup lang="ts">
const tags = defineModel<string[]>({
  default: [],
});

const creatingTag = ref(false);
const tagInput = ref("");

function showTagInput(event: MouseEvent) {
  const target = event.target as HTMLElement;
  if (target.classList.contains("tag")) return;
  if (target.classList.contains("tag-remove")) return;
  if (target.classList.contains("tag-input")) return;
  if (target.classList.contains("tag-text")) return;
  if (target.classList.contains("tag-remove-icon")) return;

  creatingTag.value = true;
  tagInput.value = "";
  setTimeout(() => {
    const input = document.querySelector(".tag-input") as HTMLInputElement;
    input.focus();
    input.select();
  }, 100);
}

function removeTag(index: number) {
  tags.value.splice(index, 1);

  setTimeout(() => {
    creatingTag.value = false;
  }, 20);
}

function addTag() {
  if (tagInput.value.trim() === "") {
    creatingTag.value = false;
    return;
  }
  tags.value.push(tagInput.value.trim());
  creatingTag.value = false;
  tagInput.value = "";
}

function hideTagInput() {
  creatingTag.value = false;

  setTimeout(() => {
    creatingTag.value = false;
  }, 20);
}
</script>

<template>
  <div class="tags" @click="showTagInput">
    <div
      v-for="(tag, index) in tags"
      :key="index"
      class="tag"
    >
      <span class="tag-text">#{{ tag }}</span>
      <div class="tag-remove" @click="removeTag(index)">
        <Icon name="material-symbols:cancel-outline" />
      </div>
    </div>
    <div v-if="creatingTag" class="tag">
                <span class="tag-text">
                  #
                  <input
                    v-model="tagInput"
                    class="tag-input"
                    size="1"
                    @input="
                      (event) => {
                        // @ts-ignore
                        event.target.size =
                          // @ts-ignore
                          event.target?.value.length > 0
                            // @ts-ignore
                            ? event.target?.value.length
                            : 1;
                      }
                    "
                    @keydown.enter="addTag"
                  />
                </span>
      <div class="tag-remove" @click="hideTagInput">
        <Icon
          class="tag-remove-icon"
          name="material-symbols:cancel-outline"
        />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.tags {
  height: 100%;
  width: 100%;
  cursor: pointer;

  .tag {
    margin: 0.25rem;
    padding: 4px 10px;
    background-color: var(--opposite);
    color: var(--background);
    border-radius: 1rem;
    text-align: center;
    line-height: 24px;
    user-select: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 1px;

    .tag-text {
      font-size: 0.9rem;
      font-weight: 400;
      color: var(--text2);

      input {
        border: none;
        outline: none;
        background-color: transparent;
        color: var(--background);
        font-size: 0.9rem;
        font-weight: 400;
        font-family: monospace;
      }
    }

    .tag-remove {
      cursor: pointer;
      display: flex;
      justify-content: center;
      align-items: center;
      width: 1.5rem;
      height: 1.5rem;

      span {
        color: var(--text2);
      }
    }
  }
}
</style>