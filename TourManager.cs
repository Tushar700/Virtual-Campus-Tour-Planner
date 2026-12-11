using UnityEngine;

// Optional. Put this on an empty GameObject named exactly "TourManager".
// The web page calls GoToStop("class-101") when the visitor presses Next/Previous stop.
// For each stop, create an empty GameObject in the scene named exactly like its id
// in js/stops.js (e.g. "class-101") and place it where visitors should stand.
public class TourManager : MonoBehaviour
{
    [SerializeField] Transform player;                 // your walking character / camera rig
    [SerializeField] float standBackDistance = 2f;     // how far in front of the marker to land

    public void GoToStop(string stopId)
    {
        GameObject marker = GameObject.Find(stopId);
        if (marker == null) { Debug.LogWarning("TourManager: no marker named " + stopId); return; }

        var controller = player.GetComponent<CharacterController>();
        if (controller != null) controller.enabled = false;   // CharacterController blocks direct moves

        Vector3 target = marker.transform.position - marker.transform.forward * standBackDistance;
        player.position = new Vector3(target.x, marker.transform.position.y, target.z);

        Vector3 look = marker.transform.position - player.position;
        look.y = 0;
        if (look.sqrMagnitude > 0.01f) player.rotation = Quaternion.LookRotation(look);

        if (controller != null) controller.enabled = true;
    }
}
