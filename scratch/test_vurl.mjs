// Test the VURL regex from the actual service file
const testNotes = "VURL[https://youtube.com/watch?v=test123]VURL_END Focus on form";
const vurlMatch = testNotes.match(/^VURL\[(.*?)\]VURL_END\s*(.*)$/s);
console.log("Input:", testNotes);
console.log("Match result:", vurlMatch);
if (vurlMatch) {
  console.log("✅ video_url:", vurlMatch[1]);
  console.log("✅ notes:", vurlMatch[2]);
} else {
  console.log("❌ NO MATCH - regex is broken");
}
